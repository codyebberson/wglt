#!/usr/bin/env node

import cp from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

interface ProjectConfig {
  projectName: string;
}

const PROJECT_NAME_REGEX = /^[a-zA-Z0-9-_]+$/;
const PROJECT_NAME_MESSAGE =
  'Project name may only include letters, numbers, dashes, and underscores';

/**
 * The starter template is bundled with this package at build time.
 * See scripts/copy-template.js.
 */
const TEMPLATE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../template');

async function prompt(
  terminal: readline.Interface,
  question: string,
  defaultValue: string,
  validationFunc: (str: string) => boolean,
  validationMessage: string
): Promise<string> {
  while (true) {
    const defaultPrompt = defaultValue ? ` (${defaultValue})` : '';
    const answer = (await terminal.question(`${question}${defaultPrompt}: `)) || defaultValue;
    if (validationFunc(answer)) {
      return answer;
    }
    console.log(validationMessage);
  }
}

async function getConfig(args: string[]): Promise<ProjectConfig> {
  // Allow the project name as a command line argument: npm init wglt my-game
  const argName = args[0];
  if (argName) {
    if (!PROJECT_NAME_REGEX.test(argName)) {
      throw new Error(PROJECT_NAME_MESSAGE);
    }
    return { projectName: argName };
  }

  const terminal = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    const projectName = await prompt(
      terminal,
      'What is your project name?',
      'wglt-hello-world',
      (name) => PROJECT_NAME_REGEX.test(name),
      PROJECT_NAME_MESSAGE
    );
    return { projectName };
  } finally {
    terminal.close();
  }
}

function tryExec(command: string, cwd: string): boolean {
  try {
    cp.execSync(command, { cwd, stdio: 'inherit' });
    return true;
  } catch {
    return false;
  }
}

function initializeProject(config: ProjectConfig): void {
  const projectDir = path.join(process.cwd(), config.projectName);

  if (fs.existsSync(projectDir)) {
    throw new Error(`Directory ${config.projectName} already exists`);
  }

  try {
    console.log('Creating starter project...');
    fs.cpSync(TEMPLATE_DIR, projectDir, { recursive: true });
    fs.renameSync(path.join(projectDir, 'gitignore'), path.join(projectDir, '.gitignore'));

    const packageJsonPath = path.join(projectDir, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    pkg.name = config.projectName;
    fs.writeFileSync(packageJsonPath, `${JSON.stringify(pkg, null, 2)}\n`);

    console.log('Installing dependencies...');
    cp.execSync('npm install', { cwd: projectDir, stdio: 'inherit' });
  } catch (error) {
    // Clean up on failure
    fs.rmSync(projectDir, { recursive: true, force: true });
    throw error;
  }

  // Git is optional; skip it if git is not installed or not configured
  console.log('Initializing new git repository...');
  if (
    !(
      tryExec('git init', projectDir) &&
      tryExec('git add .', projectDir) &&
      tryExec('git commit -m "Initial commit from WGLT initializer"', projectDir)
    )
  ) {
    console.log('Skipped git initialization');
  }

  console.log(`Successfully created project ${config.projectName}!`);
  console.log('Next steps:');
  console.log(`  cd ${config.projectName}`);
  console.log('  npm run dev');
}

export async function main(args: string[] = process.argv.slice(2)): Promise<void> {
  console.log('Welcome to WGLT project initializer!');
  const config = await getConfig(args);
  initializeProject(config);
}

if (process.env.NODE_ENV !== 'test') {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
