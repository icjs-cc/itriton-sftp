/**
 * SFTP连接配置接口
 */
export interface SftpConnectionConfig {
  /** 服务器主机地址 */
  host: string;
  /** 端口号，默认22 */
  port?: number;
  /** 用户名 */
  username: string;
  /** 密码（可选，与privateKey二选一） */
  password?: string;
  /** 私钥文件路径（可选，与password二选一） */
  privateKey?: string;
  /** 私钥密码（可选） */
  passphrase?: string;
  /** 连接超时时间（毫秒），默认20000 */
  readyTimeout?: number;
}

/**
 * 传输模式枚举
 */
export enum TransferMode {
  /** 单文件传输 */
  SINGLE = 'single',
  /** 压缩包传输 */
  ARCHIVE = 'archive',
  /** 自动选择（根据文件数量） */
  AUTO = 'auto'
}

/**
 * 运行配置接口
 */
export interface RunConfig {
  /** 本地源目录 */
  localPath: string;
  /** 远程目标目录 */
  remotePath: string;
  /** 需要排除的文件/目录模式 */
  exclude?: string[];
  /** 运行前是否清空远程目录 */
  cleanRemote?: boolean;
  /** 是否保留远程目录结构 */
  preserveStructure?: boolean;
  /** 传输模式 */
  transferMode?: TransferMode;
  /** 自动模式下切换到压缩传输的文件数量阈值 */
  archiveThreshold?: number;
  /** 压缩格式，默认tar.gz */
  archiveFormat?: 'tar.gz' | 'zip';
  /** 服务器解压命令模板 */
  extractCommand?: string;
}

/**
 * SFTP完整配置接口
 */
export interface SftpConfig {
  /** 配置名称 */
  name: string;
  /** 连接配置 */
  connection: SftpConnectionConfig;
  /** 运行配置 */
  run: RunConfig;
  /** 配置描述 */
  description?: string;
}

/**
 * 配置文件结构接口
 */
export interface SftpConfigFile {
  /** 配置版本 */
  version: string;
  /** 默认配置名称 */
  default?: string;
  /** 配置列表 */
  configs: Record<string, SftpConfig>;
}

/**
 * 运行选项接口
 */
export interface RunOptions {
  /** 配置名称 */
  config?: string;
  /** 是否显示详细信息 */
  verbose?: boolean;
  /** 是否进行试运行（不实际上传） */
  dryRun?: boolean;
  /** 是否强制覆盖 */
  force?: boolean;
}

/**
 * 运行结果接口
 */
export interface RunResult {
  /** 是否成功 */
  success: boolean;
  /** 上传的文件数量 */
  uploadedFiles: number;
  /** 删除的文件数量 */
  deletedFiles: number;
  /** 总耗时（毫秒） */
  duration: number;
  /** 错误信息 */
  error?: string;
  /** 详细日志 */
  logs: string[];
}

/**
 * 初始化选项接口
 */
export interface InitOptions {
  /** 配置名称 */
  name?: string;
  /** 是否强制覆盖现有配置 */
  force?: boolean;
  /** 是否使用交互式配置 */
  interactive?: boolean;
}

/**
 * 文件传输状态枚举
 */
export enum TransferStatus {
  /** 准备中 */
  PREPARING = 'preparing',
  /** 上传中 */
  UPLOADING = 'uploading',
  /** 删除中 */
  DELETING = 'deleting',
  /** 完成 */
  COMPLETED = 'completed',
  /** 失败 */
  FAILED = 'failed'
}

/**
 * 文件传输信息接口
 */
export interface TransferInfo {
  /** 本地文件路径 */
  localPath: string;
  /** 远程文件路径 */
  remotePath: string;
  /** 文件大小 */
  size: number;
  /** 传输状态 */
  status: TransferStatus;
  /** 错误信息 */
  error?: string;
}

/**
 * 日志级别枚举
 */
export enum LogLevel {
  /** 调试 */
  DEBUG = 'debug',
  /** 信息 */
  INFO = 'info',
  /** 警告 */
  WARN = 'warn',
  /** 错误 */
  ERROR = 'error'
}