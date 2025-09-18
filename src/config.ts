import fs from 'fs';
import path from 'path';
import inquirer from 'inquirer';
import chalk from 'chalk';
import { SftpConfig, SftpConfigFile, InitOptions, TransferMode } from './types.js';

/**
 * 默认配置文件名
 */
export const CONFIG_FILE_NAME = '.sftp.json';

/**
 * 获取配置文件路径
 * @param rootDir 项目根目录
 * @returns 配置文件完整路径
 */
export function getConfigPath(rootDir: string = process.cwd()): string {
  return path.join(rootDir, CONFIG_FILE_NAME);
}

/**
 * 检查配置文件是否存在
 * @param rootDir 项目根目录
 * @returns 是否存在配置文件
 */
export function configExists(rootDir: string = process.cwd()): boolean {
  return fs.existsSync(getConfigPath(rootDir));
}

/**
 * 读取配置文件
 * @param rootDir 项目根目录
 * @returns 配置文件内容
 */
export function readConfig(rootDir: string = process.cwd()): SftpConfigFile {
  const configPath = getConfigPath(rootDir);
  
  if (!fs.existsSync(configPath)) {
    throw new Error(`配置文件不存在: ${configPath}`);
  }
  
  try {
    const content = fs.readFileSync(configPath, 'utf8');
    return JSON.parse(content) as SftpConfigFile;
  } catch (error) {
    throw new Error(`读取配置文件失败: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * 写入配置文件
 * @param config 配置内容
 * @param rootDir 项目根目录
 */
export function writeConfig(config: SftpConfigFile, rootDir: string = process.cwd()): void {
  const configPath = getConfigPath(rootDir);
  
  try {
    const content = JSON.stringify(config, null, 2);
    fs.writeFileSync(configPath, content, 'utf8');
  } catch (error) {
    throw new Error(`写入配置文件失败: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * 创建默认配置模板
 * @param name 配置名称
 * @returns 默认配置
 */
export function createDefaultConfig(name: string = 'default'): SftpConfig {
  return {
    name,
    description: `${name} SFTP运行配置`,
    connection: {
      host: 'your-server.com',
      port: 22,
      username: 'your-username',
      password: 'your-password', // 或者使用 privateKey
      readyTimeout: 20000
    },
    run: {
      localPath: './dist',
      remotePath: '/var/www/html',
      exclude: [
        'node_modules',
        '.git',
        '.DS_Store',
        '*.log'
      ],
      cleanRemote: false,
      preserveStructure: true,
      transferMode: TransferMode.AUTO,
      archiveThreshold: 10,
      archiveFormat: 'tar.gz' as const,
      extractCommand: 'cd {remotePath} && tar -xzf {archiveName} && rm {archiveName}'
    }
  };
}

/**
 * 交互式配置答案接口
 */
interface ConfigAnswers {
  name: string;
  description: string;
  host: string;
  port: number;
  username: string;
  authType: 'password' | 'privateKey';
  password?: string;
  privateKey?: string;
  passphrase?: string;
  localPath: string;
  remotePath: string;
  cleanRemote: boolean;
  exclude: string;
  transferMode: string;
  archiveThreshold?: number;
}

/**
 * 交互式配置创建
 * @returns 用户输入的配置
 */
export async function interactiveConfig(): Promise<SftpConfig> {
  console.log(chalk.blue('🚀 开始创建SFTP运行配置...\n'));
  
  const answers = await inquirer.prompt<ConfigAnswers>([
    {
      type: 'input',
      name: 'name',
      message: '配置名称:',
      default: 'default',
      validate: (input: string) => input.trim() !== '' || '配置名称不能为空'
    },
    {
      type: 'input',
      name: 'description',
      message: '配置描述:',
      default: (answers: ConfigAnswers) => `${answers.name} SFTP运行配置`
    },
    {
      type: 'input',
      name: 'host',
      message: '服务器地址:',
      validate: (input: string) => input.trim() !== '' || '服务器地址不能为空'
    },
    {
      type: 'number',
      name: 'port',
      message: '端口号:',
      default: 22
    },
    {
      type: 'input',
      name: 'username',
      message: '用户名:',
      validate: (input: string) => input.trim() !== '' || '用户名不能为空'
    },
    {
      type: 'list',
      name: 'authType',
      message: '认证方式:',
      choices: [
        { name: '密码认证', value: 'password' },
        { name: '密钥认证', value: 'privateKey' }
      ]
    },
    {
      type: 'password',
      name: 'password',
      message: '密码:',
      when: (answers: ConfigAnswers) => answers.authType === 'password',
      mask: '*'
    },
    {
      type: 'input',
      name: 'privateKey',
      message: '私钥文件路径 (例如: ~/.ssh/id_rsa):',
      when: (answers: ConfigAnswers) => answers.authType === 'privateKey',
      validate: (input: string) => {
        if (!input.trim()) return '私钥文件路径不能为空';
        const expandedPath = input.replace(/^~/, process.env.HOME || '');
        return fs.existsSync(expandedPath) || '私钥文件不存在';
      }
    },
    {
      type: 'password',
      name: 'passphrase',
      message: '私钥密码 (可选):',
      when: (answers: ConfigAnswers) => answers.authType === 'privateKey',
      mask: '*'
    },
    {
      type: 'input',
      name: 'localPath',
      message: '本地目录:',
      default: './dist',
      validate: (input: string) => input.trim() !== '' || '本地目录不能为空'
    },
    {
      type: 'input',
      name: 'remotePath',
      message: '远程目录:',
      default: '/var/www/html',
      validate: (input: string) => input.trim() !== '' || '远程目录不能为空'
    },
    {
      type: 'confirm',
      name: 'cleanRemote',
      message: '运行前是否清空远程目录?',
      default: false
    },
    {
      type: 'input',
      name: 'exclude',
      message: '排除文件/目录 (逗号分隔):',
      default: 'node_modules,.git,.DS_Store,*.log'
    },
    {
      type: 'list',
      name: 'transferMode',
      message: '传输模式:',
      choices: [
        { name: '自动选择 (推荐)', value: 'auto' },
        { name: '单文件传输', value: 'single' },
        { name: '压缩包传输', value: 'archive' }
      ],
      default: 'auto'
    },
    {
      type: 'number',
      name: 'archiveThreshold',
      message: '自动切换到压缩传输的文件数量阈值:',
      default: 10,
      when: (answers: ConfigAnswers) => answers.transferMode === 'auto'
    }
  ]);

  // 处理私钥路径
  if (answers.privateKey) {
    answers.privateKey = answers.privateKey.replace(/^~/, process.env.HOME || '');
  }

  // 处理排除列表
  const exclude = answers.exclude
    ? answers.exclude.split(',').map((item: string) => item.trim()).filter(Boolean)
    : [];

  return {
    name: answers.name,
    description: answers.description,
    connection: {
      host: answers.host,
      port: answers.port,
      username: answers.username,
      ...(answers.authType === 'password' 
        ? { password: answers.password }
        : { 
            privateKey: answers.privateKey,
            ...(answers.passphrase && { passphrase: answers.passphrase })
          }
      ),
      readyTimeout: 20000
    },
    run: {
      localPath: answers.localPath,
      remotePath: answers.remotePath,
      exclude,
      cleanRemote: answers.cleanRemote,
      preserveStructure: true,
      transferMode: answers.transferMode as TransferMode,
      archiveThreshold: answers.archiveThreshold || 10,
      archiveFormat: 'tar.gz' as const,
      extractCommand: 'cd {remotePath} && tar -xzf {archiveName} && rm {archiveName}'
    }
  };
}

/**
 * 初始化配置文件
 * @param options 初始化选项
 * @param rootDir 项目根目录
 */
export async function initConfig(options: InitOptions = {}, rootDir: string = process.cwd()): Promise<void> {
  const configPath = getConfigPath(rootDir);
  
  // 检查配置文件是否已存在
  if (configExists(rootDir) && !options.force) {
    console.log(chalk.yellow('⚠️  配置文件已存在!'));
    const { overwrite } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'overwrite',
        message: '是否覆盖现有配置文件?',
        default: false
      }
    ]);
    
    if (!overwrite) {
      console.log(chalk.blue('ℹ️  操作已取消'));
      return;
    }
  }
  
  let config: SftpConfig;
  
  if (options.interactive !== false) {
    // 交互式配置
    config = await interactiveConfig();
  } else {
    // 使用默认模板
    config = createDefaultConfig(options.name);
  }
  
  // 创建配置文件结构
  const configFile: SftpConfigFile = {
    version: '1.0.0',
    default: config.name,
    configs: {
      [config.name]: config
    }
  };
  
  // 写入配置文件
  writeConfig(configFile, rootDir);
  
  console.log(chalk.green(`✅ 配置文件已创建: ${configPath}`));
  console.log(chalk.blue(`ℹ️  配置名称: ${config.name}`));
  console.log(chalk.blue(`ℹ️  服务器: ${config.connection.host}:${config.connection.port}`));
  console.log(chalk.blue(`ℹ️  本地目录: ${config.run.localPath}`));
  console.log(chalk.blue(`ℹ️  远程目录: ${config.run.remotePath}`));
  
  if (options.interactive !== false) {
    console.log(chalk.yellow('\n⚠️  请检查配置文件并根据需要进行调整'));
    console.log(chalk.yellow('⚠️  确保服务器连接信息正确无误'));
  } else {
    console.log(chalk.yellow('\n⚠️  这是一个模板配置文件'));
    console.log(chalk.yellow('⚠️  请编辑配置文件并填入正确的服务器信息'));
  }
}

/**
 * 获取指定名称的配置
 * @param configName 配置名称
 * @param rootDir 项目根目录
 * @returns 配置对象
 */
export function getConfig(configName?: string, rootDir: string = process.cwd()): SftpConfig {
  const configFile = readConfig(rootDir);
  
  // 如果没有指定配置名称，使用默认配置
  const targetConfigName = configName || configFile.default;
  
  if (!targetConfigName) {
    throw new Error('未指定配置名称且没有默认配置');
  }
  
  const config = configFile.configs[targetConfigName];
  if (!config) {
    throw new Error(`配置 "${targetConfigName}" 不存在`);
  }
  
  return config;
}

/**
 * 列出所有配置
 * @param rootDir 项目根目录
 * @returns 配置名称列表
 */
export function listConfigs(rootDir: string = process.cwd()): string[] {
  const configFile = readConfig(rootDir);
  return Object.keys(configFile.configs);
}
