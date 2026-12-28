/**
 * 构建后翻译脚本
 *
 * 这个脚本会在构建完成后，将 main.js 中的英文字符串替换为中文。
 * 这样可以保持源代码与上游同步，同时提供中文界面。
 *
 * 使用方式：在 esbuild.config.mjs 中配置构建后运行此脚本
 */

import { readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 翻译映射表
const TRANSLATIONS = {
    // ========== manifest.json 和 package.json ==========
    '"Git"': '"Git (中文版)"',
    '"Integrate Git version control with automatic backup and other advanced features."':
        '"在 Obsidian.md 中集成 Git 版本控制，自动备份及其他高级功能。"',

    // ========== 设置页面标题 ==========
    '"Automatic"': '"自动"',
    '"Commit message"': '"提交信息"',
    '"Commit-and-sync"': '"提交并同步"',
    '"Hunk management"': '"代码块管理"',
    '"Line author information"': '"行作者信息"',
    '"History view"': '"历史记录视图"',
    '"Source control view"': '"源代码管理视图"',
    '"Miscellaneous"': '"杂项"',
    '"Authentication/commit author"': '"认证/提交作者"',
    '"Commit author"': '"提交作者"',
    '"Advanced"': '"高级"',
    '"Support"': '"支持"',
    '"Donate"': '"捐赠"',

    // ========== 设置项名称 ==========
    '"Split timers for automatic commit and sync"':
        '"为自动提交和同步使用分离的计时器"',
    '"Auto push interval (minutes)"': '"自动推送间隔（分钟）"',
    '"Auto pull interval (minutes)"': '"自动拉取间隔（分钟）"',
    '"Pull on startup"': '"启动时拉取"',
    '"Push on commit-and-sync"': '"提交并同步时推送"',
    '"Pull on commit-and-sync"': '"提交并同步时拉取"',
    '"Signs"': '"标记"',
    '"Hunk commands"': '"代码块命令"',
    '"Status bar with summary of line changes"': '"状态栏显示行更改摘要"',
    '"Show Author"': '"显示作者"',
    '"Show Date"': '"显示日期"',
    '"Show status bar"': '"显示状态栏"',
    '"Show branch status bar"': '"显示分支状态栏"',
    '"Show the count of modified files in the status bar"':
        '"在状态栏中显示修改文件的数量"',
    '"Password/Personal access token"': '"密码/个人访问令牌"',
    '"Author name for commit"': '"提交作者名称"',
    '"Author email for commit"': '"提交作者邮箱"',
    '"Update submodules"': '"更新子模块"',
    '"Submodule recurse checkout/switch"': '"子模块递归检出/切换"',
    '"HTTP/HTTPS Proxy URL"': '"HTTP/HTTPS 代理 URL"',
    '"Git inactivity timeout (seconds)"': '"Git 无输出超时（秒）"',
    '"Import shell environment"': '"导入 Shell 环境"',
    '"Use your shell\'s exported variables to find installed tools and SSH agents. Bash, Zsh, and Fish on macOS and Linux."':
        '"使用 Shell 导出的变量查找已安装的工具和 SSH agent。支持 macOS 和 Linux 上的 Bash、Zsh 与 Fish。"',
    '"Abort Git commands after this many seconds without output. Progress output resets the timer. Set to 0 to disable. Restart Obsidian to apply."':
        '"Git 命令在指定时间内没有输出时将被中止。每次输出进度都会重新计时。设为 0 可禁用；重启 Obsidian 后生效。"',
    '"Custom Git binary path"': '"自定义 Git 二进制路径"',
    '"Additional environment variables"': '"额外的环境变量"',
    '"Additional PATH environment variable paths"':
        '"额外的 PATH 环境变量路径"',
    '"Reload with new environment variables"': '"使用新环境变量重新加载"',
    '"Custom base path (Git repository path)"':
        '"自定义基础路径（Git 仓库路径）"',
    "\"Custom Git directory path (Instead '.git')\"":
        "\"自定义 Git 目录路径（替代 '.git')\"",
    '"Disable on this device"': '"在此设备上禁用"',
    '"Follow movement and copies across files and commits"':
        '"跟踪跨文件和提交的移动和复制"',
    '"Show commit hash"': '"显示提交哈希"',
    '"Author name display"': '"作者名称显示"',
    '"Authoring date display"': '"创作日期显示"',
    '"Custom authoring date format"': '"自定义创作日期格式"',
    '"Authoring date display timezone"': '"创作日期显示时区"',
    '"Text color"': '"文本颜色"',
    '"Ignore whitespace and newlines in changes"': '"忽略更改中的空白和换行"',
    '"Preview commit message"': '"预览提交信息"',
    '"List filenames affected by commit in the commit body"':
        '"在提交正文中列出受影响的文件名"',
    '"{{date}} placeholder format"': '"{{date}}占位符格式"',
    '"{{hostname}} placeholder replacement"': '"{{hostname}}占位符替换"',
    '"Commit message on manual commit"': '"手动提交时的提交信息"',
    '"Commit message script"': '"提交信息脚本"',
    '"Merge strategy"': '"合并策略"',
    '"Merge strategy on conflicts"': '"冲突时的合并策略"',
    '"Diff view style"': '"差异视图样式"',
    '"Disable informative notifications"': '"禁用信息通知"',
    '"Disable error notifications"': '"禁用错误通知"',
    '"Hide notifications for no changes"': '"隐藏无更改的通知"',
    '"File menu integration"': '"文件菜单集成"',
    '"Automatically refresh source control view on file changes"':
        '"文件更改时自动刷新源代码管理视图"',
    '"Source control view refresh interval"': '"源代码管理视图刷新间隔"',

    // ========== 设置项描述 ==========
    '"Enable to use one interval for commit and another for sync."':
        '"启用后，提交和同步将使用不同的时间间隔。"',
    '"Push commits every X minutes. Set to 0 (default) to disable."':
        '"每 X 分钟推送提交。设置为 0（默认值）以禁用。"',
    '"Pull changes every X minutes. Set to 0 (default) to disable."':
        '"每 X 分钟拉取更改。设置为 0（默认值）以禁用。"',
    '"Automatically pull commits when Obsidian starts."':
        '"当 Obsidian 启动时自动拉取提交。"',
    '"Show the author of the commit in the history view."':
        '"在历史记录视图中显示提交的作者。"',
    '"Obsidian must be restarted for this change to take effect."':
        '"必须重新启动 Obsidian 才能使此更改生效。"',
    '"Show the current branch in the status bar."':
        '"在状态栏中显示当前分支。"',
    '"Recommended to use Personal Access Token instead of password. Not needed when SSH is set up."':
        '"建议使用个人访问令牌而不是密码。设置 SSH 时不需要。"',
    '"Specify custom hostname for every device."':
        '"为每个设备指定自定义主机名。"',
    '"Specify custom hostname for every device. Defaults to the OS hostname if not set on desktop."':
        '"为每个设备指定自定义主机名。桌面端如未设置则默认使用操作系统主机名。"',
    '"Decide how to integrate commits from your remote branch into your local branch."':
        '"决定如何将远程分支的提交集成到本地分支中。"',
    '"Decide how to solve conflicts when pulling remote changes. This can be used to favor your local changes or the remote changes automatically."':
        '"决定拉取远程更改时如何解决冲突。可用于自动选择本地更改或远程更改。"',
    '"This allows you to see your changes right in your editor via colored markers and stage/reset/preview individual hunks."':
        '"这允许您通过彩色标记在编辑器中直接查看更改，并暂存/重置/预览单个代码块。"',
    "\"Adds commands to stage/reset individual Git diff hunks and navigate between them via 'Go to next/prev hunk' commands.\"":
        '"添加命令以暂存/重置单个 Git 差异代码块，并通过「转到下一个/上一个代码块」命令在它们之间导航。"',
    '"If and how the author is displayed"': '"是否以及如何显示作者"',
    '"Only available on desktop currently."': '"目前仅在桌面端可用。"',
    '"Disable Obsidian Git on this device. Useful for mobile devices or specific setups."':
        '"在此设备上禁用 Obsidian Git。对于移动设备或特定设置很有用。"',
    '"You will get a pop up to specify your message."':
        '"您将收到一个弹窗来指定您的信息。"',
    '"Disable informative notifications for git operations to minimize distraction (refer to status bar for updates)."':
        '"禁用 Git 操作的信息通知以减少干扰（请参阅状态栏以获取更新）。"',
    '"Disable error notifications of any kind to minimize distraction (refer to status bar for updates)."':
        '"禁用所有类型的错误通知以减少干扰（请参阅状态栏以获取更新）。"',
    "\"Disable notifications for 'No changes to commit/push' to minimize distraction.\"":
        '"禁用「没有更改可提交/推送」的通知以减少干扰。"',
    '"Add options to the file menu to stage, unstage and discard changes."':
        '"在文件菜单中添加暂存、取消暂存和放弃更改的选项。"',
    '"On slower machines this may cause lags. If so, just disable this option."':
        '"在较慢的机器上，这可能会导致卡顿。如果是这样，只需禁用此选项。"',
    '"Milliseconds to wait after file change before refreshing the Source Control View."':
        '"文件更改后等待刷新源代码管理视图的毫秒数。"',
    "\"A script that is run using 'sh -c' to generate the commit message. May be used to generate commit messages using AI tools. Available placeholders: {{hostname}}, {{date}}.\"":
        "\"使用 'sh -c' 运行的脚本，用于生成提交信息。可用于使用 AI 工具生成提交信息。可用占位符：{{hostname}}、{{date}}。\"",
    "\"Update submodules when pulling, pushing, and committing. This will run 'git submodule update --remote --merge' on pull, and 'git submodule foreach git push' on push.\"":
        "\"在拉取、推送和提交时更新子模块。这将在拉取时运行 'git submodule update --remote --merge'，在推送时运行 'git submodule foreach git push'。\"",
    '"When checking out or switching branches, recursively update submodules to match the state of the parent repository."':
        '"在检出或切换分支时，递归更新子模块以匹配父仓库的状态。"',
    '"Set a custom proxy for desktop native Git network operations, e.g. http://127.0.0.1:7890. Leave empty to disable."':
        '"为桌面端原生 Git 网络操作设置自定义代理，例如 http://127.0.0.1:7890。留空则禁用。"',
    '"Specify a custom path to the Git binary. This is useful if Git is not in the PATH."':
        '"指定 Git 二进制文件的自定义路径。如果 Git 不在 PATH 中，这很有用。"',
    '"Use each line for one environment variable in the format KEY=VALUE."':
        '"每行使用一个环境变量，格式为 KEY=VALUE。"',
    '"Use each line for one path"': '"每行使用一个路径"',
    '"Reload Obsidian Git with the new environment variables and/or PATH."':
        '"使用新的环境变量和/或 PATH 重新加载 Obsidian Git。"',
    '"Specify a custom base path for the Git repository. This is useful if the vault is not the root of the Git repository."':
        '"为 Git 仓库指定自定义基础路径。如果仓库不是 Git 仓库的根目录，这很有用。"',
    '"Specify a custom path to the Git directory (default: .git). This is useful for worktrees or special setups."':
        '"指定 Git 目录的自定义路径（默认：.git）。这对于工作树或特殊设置很有用。"',
    '"Set the style for the diff view. Note that the actual diff in \\"Split\\" mode is not generated by Git, but the editor itself instead so it may differ from the diff generated by Git. One advantage of this is that you can edit the text in that view."':
        '"设置差异视图的样式。请注意，「分屏」模式下的实际差异不是由 Git 生成的，而是由编辑器本身生成的，因此可能与 Git 生成的差异不同。这样做的一个优点是您可以在该视图中编辑文本。"',
    '"Show the date of the commit in the history view. The {{date}} placeholder format is used to display the date."':
        '"在历史记录视图中显示提交的日期。使用 {{date}} 占位符格式显示日期。"',
    '"Hunks are sections of grouped line changes right in your editor."':
        '"代码块是编辑器中分组行更改的部分。"',
    '"If and how the authoring date is displayed. The formats for relative and custom date formats can be configured below."':
        '"是否以及如何显示创作日期。相对日期和自定义日期格式的格式可以在下方配置。"',
    '"Specify custom date format. E.g. \\"YYYY-MM-DD HH:mm:ss\\". See Moment.js for more formats."':
        '"指定自定义日期格式。例如：\\"YYYY-MM-DD HH:mm:ss\\"。有关更多格式，请参阅 Moment.js。"',
    '"Available placeholders: {{date}} (see below), {{hostname}} (see below), {{numFiles}} (number of changed files in the commit) and {{files}} (changed files in commit message)."':
        '"可用占位符：{{date}}（见下文）、{{hostname}}（见下文）、{{numFiles}}（提交中更改的文件数量）和 {{files}}（提交信息中的更改文件）。"',
    '"Available placeholders: {{date}} (see below), {{hostname}} (see below), {{numFiles}} (number of changed files in the commit) and {{files}} (changed files in commit message). Leave empty to require manual input on each commit."':
        '"可用占位符：{{date}}（见下文）、{{hostname}}（见下文）、{{numFiles}}（提交中更改的文件数量）和 {{files}}（提交信息中的更改文件）。留空则每次提交时需要手动输入。"',
    '"Show commit authoring information next to each line"':
        '"在每行旁边显示提交作者信息"',
    '"If and how the date and time of authoring the line is displayed"':
        '"是否以及如何显示行作者的创作日期和时间"',

    // ========== 下拉选项 ==========
    // 注意：单词级翻译已移至 TEMPLATE_TRANSLATIONS 用更安全的上下文匹配
    '"Other sync service (Only updates the HEAD without touching the working directory)"':
        '"其他同步服务（仅更新 HEAD，不触及工作目录）"',
    '"None (git default)"': '"无（git 默认）"',
    '"Our changes"': '"我们的更改"',
    '"Their changes"': '"他们的更改"',
    '"Initials (default)"': '"首字母（默认）"',
    '"Full name"': '"全名"',
    '"First name"': '"名字"',
    '"Last name"': '"姓氏"',
    '"Date (default)"': '"日期（默认）"',
    '"Date and time"': '"日期和时间"',
    '"Natural language"': '"自然语言"',
    '"My local (default)"': '"我的本地（默认）"',
    '"Author\'s local"': '"作者本地"',
    '"UTC+0000/Z"': '"UTC+0000/Z"',
    '"Do not follow (default)"': '"不跟踪（默认）"',
    '"Follow within same commit"': '"在同一提交内跟踪"',
    '"Follow within all commits (maybe slow)"':
        '"在所有提交内跟踪（可能较慢）"',

    // ========== 按钮文本 ==========
    // 短字符串已移除，避免误替换代码逻辑

    // ========== 通知消息 ==========
    '"No repository found"': '"未找到仓库"',
    '"Discarded all changes in tracked files."':
        '"已放弃所有已跟踪文件中的更改。"',
    '"Discarded all files."': '"已放弃所有文件。"',
    '"Paused automatic routines."': '"已暂停自动例程。"',
    '"Resumed automatic routines."': '"已恢复自动例程。"',
    '"It seems like you are not using GitHub"': '"看起来您没有使用 GitHub"',
    '"Automatic routines are currently paused."': '"自动例程当前已暂停。"',
    '"Initialized new repo"': '"已初始化新仓库"',
    '"Aborted clone"': '"已中止克隆"',
    '"Invalid depth. Aborting clone."': '"无效的深度。正在中止克隆。"',
    '"Cloned new repo."': '"已克隆新仓库。"',
    '"Please restart Obsidian"': '"请重启 Obsidian"',
    '"Commit aborted: No commit message provided"':
        '"提交已中止：未提供提交信息"',
    '"No upstream branch is set. Please select one."':
        '"未设置上游分支。请选择一个。"',
    '"Aborted"': '"已中止"',
    '"ObsidianGit: Base path does not exist"': '"ObsidianGit：基础路径不存在"',
    '"Git is not ready. When all settings are correct you can configure commit-sync, etc."':
        '"Git 尚未就绪。当所有设置正确时，您可以配置提交同步等。"',
    '"Successfully deleted repository. Reloading plugin..."':
        '"已成功删除仓库。正在重新加载插件..."',

    // ========== 源代码管理视图 ==========
    '"Staged Changes"': '"已暂存的更改"',
    '"Recently Pulled Files"': '"最近拉取的文件"',
    '"Commit Message"': '"提交信息"',
    '"Stage all"': '"全部暂存"',
    '"Unstage all"': '"全部取消暂存"',
    '"Change Layout"': '"更改布局"',

    // ========== 命令名称 ==========
    '"Edit .gitignore"': '"编辑 .gitignore"',
    '"Open source control view"': '"打开源代码管理视图"',
    '"Open history view"': '"打开历史视图"',
    '"Open diff view"': '"打开差异视图"',
    '"Open file on GitHub"': '"在 GitHub 上打开文件"',
    '"Open file history on GitHub"': '"在 GitHub 上打开文件历史"',
    '"Switch to remote branch"': '"切换到远程分支"',
    '"Add file to .gitignore"': '"添加文件到 .gitignore"',
    '"Commit-and-sync"': '"提交并同步"',
    '"Commit-and-sync and then close Obsidian"': '"提交并同步后关闭 Obsidian"',
    '"Commit-and-sync with specific message"': '"使用特定信息提交并同步"',
    '"Commit all changes"': '"提交所有更改"',
    '"Commit all changes with specific message"': '"使用特定信息提交所有更改"',
    '"Commit staged"': '"提交已暂存"',
    '"Commit staged with specific message"': '"使用特定信息提交已暂存"',
    '"Commit with specific message"': '"使用特定信息提交"',
    '"Amend staged"': '"修正已暂存"',
    '"Stage current file"': '"暂存当前文件"',
    '"Unstage current file"': '"取消暂存当前文件"',
    '"Edit remotes"': '"编辑远程仓库"',
    '"Remove remote"': '"删除远程仓库"',
    '"Set upstream branch"': '"设置上游分支"',
    '"CAUTION: Delete repository"': '"注意：删除仓库"',
    '"CAUTION: Discard all changes"': '"注意：放弃所有更改"',
    '"Initialize a new repo"': '"初始化新仓库"',
    '"Clone an existing remote repo"': '"克隆现有的远程仓库"',
    '"List changed files"': '"列出更改的文件"',
    '"Switch branch"': '"切换分支"',
    '"Create new branch"': '"创建新分支"',
    '"Delete branch"': '"删除分支"',
    '"Pause/Resume automatic routines"': '"暂停/恢复自动例程"',
    '"Raw command"': '"原始命令"',
    '"Toggle line author information"': '"切换行作者信息"',
    '"Reset hunk"': '"重置代码块"',
    '"Stage hunk"': '"暂存代码块"',
    '"Preview hunk"': '"预览代码块"',
    '"Go to next hunk"': '"转到下一个代码块"',
    '"Go to previous hunk"': '"转到上一个代码块"',

    // ========== 状态消息 ==========
    '"No changes"': '"没有更改"',
    '"No changes to commit"': '"没有更改可提交"',
    '"No commits to push"': '"没有提交可推送"',
    '"No network connection available"': '"没有可用的网络连接"',
    '"Git is offline"': '"Git 处于离线状态"',
    '"Git is ready"': '"Git 已就绪"',
    '"Updating workdir"': '"正在更新工作目录"',
    '"Cloning"': '"正在克隆"',
    '"Fetching"': '"正在获取"',
    '"Pushing"': '"正在推送"',
    '"Fetched from remote"': '"已从远程获取"',
    '"Pushed to remote"': '"已推送到远程"',
    '"Checking repository status..."': '"正在检查仓库状态..."',
    '"Adding files..."': '"正在添加文件..."',
    '"Committing changes..."': '"正在提交更改..."',
    '"Analyzing workdir"': '"正在分析工作目录"',
    '"Initializing clone"': '"正在初始化克隆"',
    '"Initializing fetch"': '"正在初始化获取"',
    '"Initializing pull"': '"正在初始化拉取"',
    '"Initializing push"': '"正在初始化推送"',
    '"Receiving objects"': '"正在接收对象"',
    '"Resolving deltas"': '"正在解析增量"',
    '"Fetching remote branches"': '"正在获取远程分支"',
    '"Finished pull"': '"拉取完成"',
    '"Starting task"': '"正在开始任务"',
    '"Reloading settings"': '"正在重新加载设置"',
    '"Git view mounted"': '"Git 视图已挂载"',
    '"Where is my file !!!"': '"我的文件在哪里！！！"',
    '"Too many files to list"': '"文件太多，无法列出"',
    '"Too many changes to display"': '"更改太多，无法显示"',
    '"Diff too big to be displayed"': '"差异太大，无法显示"',
    '"Binary file"': '"二进制文件"',
    '"Binary files"': '"二进制文件"',
    '"Pull: Everything is up-to-date"': '"拉取：一切都是最新的"',
    '"You have merge conflicts. Resolve them and commit afterwards."':
        '"存在合并冲突。请解决冲突后提交。"',
    '"Git: Going into offline mode. Future network errors will no longer be displayed."':
        '"Git：进入离线模式。未来的网络错误将不再显示。"',
    '"Failed on initialization!"': '"初始化失败！"',

    // ========== 对话框和提示 ==========
    '"DELETE ALL YOUR LOCAL CONFIG AND PLUGINS"': '"删除所有本地配置和插件"',
    '"Enter remote URL"': '"输入远程 URL"',
    '"Select branch to checkout"': '"选择要检出的分支"',
    '"Select a remote"': '"选择远程仓库"',
    '"Select or create a new remote branch by typing its name and selecting it"':
        '"输入名称并选择以选择或创建新的远程分支"',
    '"Select or create a new remote by typing its name and selecting it"':
        '"输入名称并选择以选择或创建新的远程仓库"',
    '"Specify your username"': '"指定您的用户名"',
    '"Enter a response to the message."': '"输入对消息的回复。"',
    '"Enter directory for clone. It needs to be empty or not existent."':
        '"输入克隆目录。它需要为空或不存在。"',
    '"Auto backup: Please enter a custom commit message. Leave empty to abort"':
        '"自动备份：请输入自定义提交信息。留空则中止"',
    '"Authentication failed. Please try with different credentials"':
        '"认证失败。请尝试使用其他凭据"',
    '"Debug information copied to clipboard. May contain sensitive information!"':
        '"调试信息已复制到剪贴板。可能包含敏感信息！"',
    '"Do you really want to delete the repository (.git directory)? plugin action cannot be undone."':
        '"您真的要删除仓库（.git 目录）吗？插件操作无法撤销。"',
    '"Don\'t show notifications when there are no changes to commit or push."':
        '"当没有更改可提交或推送时不显示通知。"',
    '"Disables the plugin on this device. This setting is not synced."':
        '"在此设备上禁用插件。此设置不同步。"',
    '"Can\'t find a valid git repository. Please create one via the given command or clone an existing repo."':
        '"找不到有效的 Git 仓库。请通过给定命令创建一个或克隆现有仓库。"',
    '"Did not commit, because you have conflicts. Please resolve them and commit per command."':
        '"未提交，因为存在冲突。请解决冲突后通过命令提交。"',
    '"Cannot push. You have conflicts"': '"无法推送。存在冲突"',
    '"A simple fast-forward merge was not possible."':
        '"无法进行简单的快进合并。"',
    '"Remote branch is not configured"': '"远程分支未配置"',
    '"Aborted. No upstream-branch is set!"': '"已中止。未设置上游分支！"',
    '"Type in your password. You won\'t be able to see it again."':
        '"输入您的密码。您将无法再次查看它。"',
    '"Username on your git server. E.g. your username on GitHub"':
        '"您的 Git 服务器用户名。例如：您的 GitHub 用户名"',
    '"These settings usually don\'t need to be changed, but may be required for special setups."':
        '"这些设置通常不需要更改，但对于特殊设置可能是必需的。"',
    '"Not supported files will be opened by default app!"':
        '"不支持的文件将使用默认应用打开！"',
    '"Type your commit message"': '"输入提交信息"',
    '"Prefix date"': '"在开头加日期"',
    '"Suffix date"': '"在末尾加日期"',
    '"Commit with the date prefixed"': '"在提交信息开头加上日期并提交"',
    '"Commit with the date suffixed"': '"在提交信息末尾加上日期并提交"',
    '"This branch isn\'t merged into HEAD. Force delete?"':
        '"此分支未合并到 HEAD。强制删除？"',
    '"Specify depth of clone. Leave empty for full clone."':
        '"指定克隆深度。留空则进行完整克隆。"',
    '"Untracked"': '"未跟踪"',
    '"Working Dir"': '"工作目录"',

    // ========== 视图和标题 ==========
    '"Source Control"': '"源代码管理"',
    '"History"': '"历史记录"',
    '"Diff View"': '"差异视图"',
    '"Diff view"': '"差异视图"',
    '"Git View"': '"Git 视图"',
    '"Open File"': '"打开文件"',
    '"Vault Root"': '"仓库根目录"',
    '"Edit .gitignore"': '"编辑 .gitignore"',
    '"Open in default app"': '"在默认应用中打开"',
    '"Show in system explorer"': '"在系统资源管理器中显示"',
    '"Open File"': '"打开文件"',

    // ========== 文件状态 ==========
    // 注意："file" 和 "files" 不能放在这里做全局替换，因为它们在 isomorphic-git
    // 内部被用作类型标识符（type:"file"）。具体的 UI 上下文翻译在 TEMPLATE_TRANSLATIONS 中处理。
    '"untracked file"': '"未跟踪文件"',
    '"tracked file"': '"已跟踪文件"',

    // ========== 错误消息 ==========
    '"Failed to get current branch name"': '"获取当前分支名称失败"',
    '"Failed to get remote url"': '"获取远程 URL 失败"',
    '"Failed to get remote url of submodule"': '"获取子模块远程 URL 失败"',
    '"Could not parse remote url"': '"无法解析远程 URL"',
    '"Could not resolve host"': '"无法解析主机"',
    '"Unable to resolve host"': '"无法解析主机"',
    '"Unable to open connection"': '"无法打开连接"',
    '"Invalid refspec"': '"无效的引用规格"',
    '"Git clean interactive mode is not supported"':
        '"不支持 Git clean 交互模式"',
    '"Update Index"': '"更新索引"',
    '"Update Working Dir"': '"更新工作目录"',
    '"Commit must be a string"': '"提交必须是字符串"',
    '"Config value is not a string"': '"配置值不是字符串"',
    // 注意："Escape" 是键盘按键名称，不能翻译，否则会破坏快捷键处理
    '"Cannot run git command. Trying to run: "':
        '"无法运行 Git 命令。尝试运行："',
    '"Git: Error in trackChanged."': '"Git：跟踪更改时出错。"',
    '"Git: Error while loading line authoring feature."':
        '"Git：加载行作者功能时出错。"',
    '"Git: Attempted to track change of undefined filepath. Unforeseen situation."':
        '"Git：尝试跟踪未定义文件路径的更改。意外情况。"',
    '"Git: undefined lineAuthorInfoProvider. Unexpected situation."':
        '"Git：未定义的 lineAuthorInfoProvider。意外情况。"',
    '"Aborted, because the following files are too big"':
        '"已中止，因为以下文件太大"',
    '"Please remove them or add to .gitignore."':
        '"请删除它们或添加到 .gitignore。"',
    '"Adding task to the queue, commands = "':
        '"正在将任务添加到队列，命令 = "',
    '"A fatal exception occurred in a previous task, the queue has been purged"':
        '"上一个任务中发生了致命异常，队列已被清除"',
    '"Fatal exception, any as-yet un-started tasks run through this executor will not be attempted"':
        '"致命异常，此执行器中尚未启动的任务将不会被执行"',
    '"Stdout from commit message script is empty. Using default message."':
        '"提交信息脚本的标准输出为空。使用默认信息。"',
    '"Empty response from git server."': '"Git 服务器响应为空。"',
    '"Encountered network error, but already in offline mode"':
        '"遇到网络错误，但已处于离线模式"',

    // ========== 冲突解决 ==========
    '"Please resolve them and commit them using the commands `Git: Commit all changes` followed by `Git: Push`"':
        '"请解决冲突，然后使用命令「Git：提交所有更改」后跟「Git：推送」提交"',
    '"I strongly recommend to use \\"Source mode\\" for viewing the conflicted files. For simple conflicts, in each file listed above replace every occurrence of the following text blocks with the desired text."':
        '"我强烈建议使用「源码模式」查看冲突文件。对于简单冲突，在上面列出的每个文件中，将以下文本块的每次出现替换为所需的文本。"',
    '"Are you sure you want to DELETE the "': '"您确定要删除 "',
    '"Are you sure you want to discard ALL changes in "': '"您确定要放弃 "',
    '"They are deleted according to your Obsidian trash settting."':
        '"它们将根据您的 Obsidian 回收站设置被删除。"',
    '"Discard all "': '"放弃所有 "',
    '"Delete all "': '"删除所有 "',

    // ========== 新增用户可见字符串 ==========
    '"Abort clone"': '"中止克隆"',
    '"Add to .gitignore"': '"添加到 .gitignore"',
    '"Checkout"': '"检出"',
    '"Close hunk"': '"关闭代码块"',
    '"Commit and sync"': '"提交并同步"',
    '"Copy commit hash"': '"复制提交哈希"',
    '"Copy Debug Information"': '"复制调试信息"',
    '"CTRL + SHIFT + I"': '"Ctrl + Shift + I"',
    "\"Custom Git directory path (Instead of '.git')\"":
        "\"自定义 Git 目录路径（替代 '.git')\"",
    '"Git diff of the current editor"': '"当前编辑器的 Git 差异"',
    '"GIT_DIR=/path/to/git/dir"': '"GIT_DIR=/path/to/git/dir"',
    '"Git: Add to .gitignore"': '"Git：添加到 .gitignore"',
    '"Git: Stage"': '"Git：暂存"',
    '"Git: Unstage"': '"Git：取消暂存"',
    '"Oldest age in coloring"': '"着色中的最旧年龄"',
    '"Open Git source control"': '"打开 Git 源代码管理"',
    '"Pulling...."': '"正在拉取...."',
    '"Pulling changes..."': '"正在拉取更改..."',
    '"Pushing...."': '"正在推送...."',
    '"Pushing changes..."': '"正在推送更改..."',
    '"Revert this chunk"': '"恢复此块"',
    '"Show author "': '"显示作者 "',
    '"Source mode"': '"源码模式"',
    '"Specify your password/personal access token"':
        '"指定您的密码/个人访问令牌"',
    '"This takes longer: Getting status"': '"耗时较长：正在获取状态"',
    '"Unstage hunk"': '"取消暂存代码块"',
    '"vault backup: {{date}}"': '"仓库备份：{{date}}"',

    // ========== 从123.txt提取的设置描述 ==========
    '"Commit-and-sync with default settings means staging everything -> committing -> pulling -> pushing. Ideally this is a single action that you do regularly to keep your local and remote repository in sync."':
        '"提交并同步的默认设置意味着暂存所有内容 -> 提交 -> 拉取 -> 推送。理想情况下，这是您定期执行的单个操作，用于保持本地和远程仓库同步。"',
    '"Obsidian must be restarted for the changes to take affect."':
        '"必须重新启动 Obsidian 才能使更改生效。"',
    '"Specify the path to the Git binary/executable. Git should already be in your PATH. Should only be necessary for a custom Git installation."':
        '"指定 Git 二进制/可执行文件的路径。Git 应该已经在您的 PATH 中。通常只有自定义 Git 安装时才需要。"',
    '"Use each line for a new environment variable in the format KEY=VALUE ."':
        '"每行使用一个新的环境变量，格式为 KEY=VALUE。"',
    '"Removing previously added environment variables will not take effect until Obsidian is restarted."':
        '"删除之前添加的环境变量需要重新启动 Obsidian 才能生效。"',
    '"If you like this Plugin, consider donating to support continued development."':
        '"如果您喜欢这个插件，请考虑捐赠以支持持续开发。"',

    // ========== 上游 2.43.0 新增/变更字符串（2026-11 同步） ==========
    // 设置页：状态与页面描述
    '"Git is not ready"': '"Git 尚未就绪"',
    '"When the repository is ready, automatic routines, commit, sync, and editor settings become available. Check the repository paths and Git configuration under Advanced."':
        '"当仓库就绪后，自动例程、提交、同步和编辑器设置将可用。请在「高级」中检查仓库路径和 Git 配置。"',
    '"Scheduled commit, pull, and push routines."':
        '"定时的提交、拉取和推送例程。"',
    // 设置项描述
    '"Push commits every X minutes. Set to 0 to disable."':
        '"每 X 分钟推送提交。设置为 0 以禁用。"',
    '"Pull changes every X minutes. Set to 0 to disable."':
        '"每 X 分钟拉取更改。设置为 0 以禁用。"',
    '"Exclude leaves matching files unstaged. Include stages only matching files; an empty include list commits staged files only. Configured globs override the vault limit for auto staging."':
        '"排除模式下匹配的文件将不被暂存。包含模式下仅暂存匹配的文件；包含列表为空时仅提交已暂存的文件。已配置的 glob 会覆盖自动暂存时的库限制。"',
    '"Placeholders: {{date}}, {{hostname}}, {{numFiles}}, and {{files}}. Leave empty to require manual input."':
        '"占位符：{{date}}、{{hostname}}、{{numFiles}} 和 {{files}}。留空则每次提交时需要手动输入。"',
    '"Placeholders: {{date}}, {{hostname}}, {{numFiles}}, and {{files}}."':
        '"占位符：{{date}}、{{hostname}}、{{numFiles}} 和 {{files}}。"',
    '"Run with \'sh -c\' to generate a commit message. Placeholders: {{hostname}}, {{date}}."':
        '"使用 \'sh -c\' 运行以生成提交信息。占位符：{{hostname}}、{{date}}。"',
    '"Set a hostname for this device. Defaults to the OS hostname on desktop."':
        '"为此设备设置主机名。桌面端如未设置则默认使用操作系统主机名。"',
    '"Push after committing. Disabling turns commit-and-sync into a local commit, with an optional pull."':
        '"提交后推送。禁用后，提交并同步将变为本地提交，并可选择是否拉取。"',
    '"Commit hash, author, date, and age coloring next to each line."':
        '"在每行旁边显示提交哈希、作者、日期和按年龄着色。"',
    '"Milliseconds to wait after a file change before refreshing. Minimum 500."':
        '"文件更改后等待刷新前的毫秒数。最小 500。"',
    '"Split diff computation time limit (ms)"':
        '"分屏差异计算时间上限（毫秒）"',
    '"Maximum milliseconds to compute a detailed split diff. Read-only diffs use ten times this value."':
        '"计算详细分屏差异的最大毫秒数。只读差异使用此值的十倍。"',
    // 身份与高级
    '"Username on your Git server"': '"Git 服务器用户名"',
    '"Git server password or access token"': '"Git 服务器密码或访问令牌"',
    '"Select or create a secret stored on this device for this vault."':
        '"选择或创建一个存储在此设备上、用于此库的密钥。"',
    '"Repository author name"': '"仓库提交作者名称"',
    '"Repository author email"': '"仓库提交作者邮箱"',
    '"Repository paths, Git environment, and device options."':
        '"仓库路径、Git 环境和设备选项。"',
    '"Path to the Git executable for a custom installation."':
        '"自定义安装的 Git 可执行文件路径。"',
    '"One KEY=VALUE pair per line."': '"每行一个 KEY=VALUE 键值对。"',
    '"One path per line."': '"每行一个路径。"',
    '"Removing previous variables requires an Obsidian restart."':
        '"删除先前的变量需要重启 Obsidian。"',
    '"Repository folder within the vault"': '"库中的仓库文件夹"',
    '"Choose the folder containing the Git repository. Leave empty when the repository is at the root."':
        '"选择包含 Git 仓库的文件夹。当仓库位于根目录时留空。"',
    '"Custom Git directory path (instead of .git)"':
        '"自定义 Git 目录路径（替代 .git）"',
    '"Resolved from the custom base path or vault root. Restart Obsidian to apply. Use backslashes on Windows."':
        '"相对于自定义基础路径或库根目录解析。重启 Obsidian 以生效。在 Windows 上使用反斜杠。"',
    '"This setting is not synced."': '"此设置不会同步。"',
    '"Copy debug information"': '"复制调试信息"',
    '"May contain sensitive settings."': '"可能包含敏感设置。"',
    '"Debugging and logging"': '"调试和日志"',
    '"Support continued development of the plugin."':
        '"支持插件的持续开发。"',
    '"Rebase in progress"': '"变基进行中"',
    '"Rebase in progress. Select for help continuing or aborting in a terminal."':
        '"变基进行中。点击查看如何在终端继续或中止变基。"',
    '"Rebase in progress — select for help continuing or aborting in a terminal"':
        '"变基进行中——点击查看如何在终端继续或中止变基"',
    '"Rebase in progress. Resolve conflicts and continue or abort the rebase in a terminal."':
        '"变基进行中。请在终端解决冲突后继续或中止变基。"',
    '"Merge in progress. Select for help resolving and finishing the merge."':
        '"合并进行中。点击查看如何解决并完成合并。"',
    '"Merge in progress. Select the merge icon for help resolving and finishing it."':
        '"合并进行中。点击合并图标查看如何解决并完成合并。"',
    '"Git is replaying commits on top of another version. Automatic commits wait until the rebase is finished or aborted. The plugin can help resolve and stage conflicts, but cannot continue or abort a rebase."':
        '"Git 正在将提交重放到另一个版本之上。变基完成或中止前，自动提交会暂停。插件可以帮助解决并暂存冲突，但无法继续或中止变基。"',
    '"Continue the rebase"': '"继续变基"',
    '"Resolve each conflicted file and select the plus icon to stage it. Then open a terminal in the repository and run:"':
        '"解决每个冲突文件并点击加号图标暂存，然后在仓库中打开终端并运行："',
    '"Repeat if Git stops at another conflict. Use rebase --continue rather than a normal commit to finish the rebase."':
        '"如果 Git 在其他冲突处暂停，请重复上述步骤。完成变基时请使用 rebase --continue，而不是普通提交。"',
    '"Abort the rebase"': '"中止变基"',
    '"To cancel the rebase and return to the original branch state, run in the same terminal:"':
        '"要取消变基并返回原分支状态，请在同一终端中运行："',
    '"Refresh Source Control after continuing or aborting to update the repository status."':
        '"继续或中止后请刷新源代码管理视图，以更新仓库状态。"',
    '"Got it"': '"知道了"',
    '"Shell environment import timed out after ': '"Shell 环境导入超时，已等待 ',
    // 通知消息（上游新增/变更）
    '"Upstream branch will be created on first push. Skipping pull."':
        '"首次推送时将创建上游分支。跳过拉取。"',
    '"Use set upstream branch command to set it manually if desired."':
        '"如需手动设置，请使用设置上游分支命令。"',
    '"Cannot find a Git repository. Please create one via the given command, clone an existing repo or configure repo location."':
        '"找不到 Git 仓库。请通过给定命令创建、克隆现有仓库或配置仓库位置。"',
    '"Obsidian must be restarted for the change to take effect."':
        '"必须重启 Obsidian 才能使更改生效。"',
    // 设置项名称/描述（经 this.toggle / this.dropdown 声明）
    '"Use separate commit and push intervals"': '"为提交和推送使用独立间隔"',
    '"Enable to use one interval for commits and another for pushes."':
        '"启用后，提交使用一个间隔，推送使用另一个间隔。"',
    '"Stage all changes when nothing is staged"': '"无暂存内容时暂存所有更改"',
    '"When using Commit with nothing staged, stage and commit all changes. Commit all changes and Commit-and-sync are unaffected."':
        '"使用「提交」且无暂存内容时，暂存并提交所有更改。「提交所有更改」和「提交并同步」不受影响。"',
    '"Pull commits as part of commit-and-sync."': '"在提交并同步时拉取提交。"',
    '"Squash commits before push"': '"推送前压缩提交"',
    '"Combine local unpushed commits into one before pushing. No force-push is needed."':
        '"推送前将本地未推送的提交合并为一个。无需强制推送。"',
    '"Show colored change markers in the editor and stage, reset, or preview hunks."':
        '"在编辑器中显示彩色更改标记，并可暂存、重置或预览代码块。"',
    '"Commands to stage and reset hunks and navigate between them."':
        '"用于暂存和重置代码块以及在它们之间导航的命令。"',
    '"Disable on slower machines if this causes lag."':
        '"如果在较慢的机器上导致卡顿，请禁用此项。"',
    '"Show date"': '"显示日期"',
    '"Uses the {{date}} placeholder format."': '"使用 {{date}} 占位符格式。"',
    '"Show informational notifications"': '"显示信息通知"',
    '"Show notices about Git operations. The status bar still shows updates when this is off."':
        '"显示关于 Git 操作的通知。关闭后状态栏仍会显示更新。"',
    '"Show error notifications"': '"显示错误通知"',
    '"Show error notices for Git operations."': '"显示 Git 操作的错误通知。"',
    '"Show notifications when nothing changed"': '"无更改时显示通知"',
    '"Also notify when a commit or push finds no changes."':
        '"当提交或推送没有更改时也进行通知。"',
    '"Restart Obsidian for this change to take effect."':
        '"重启 Obsidian 以使此更改生效。"',
    '"Add Stage, Unstage, and Add to .gitignore actions to the file menu."':
        '"将暂存、取消暂存和添加到 .gitignore 操作添加到文件菜单。"',
    '"Commit-and-sync and pull update submodules. Tracking branches must be configured for each submodule."':
        '"提交并同步和拉取会更新子模块。必须为每个子模块配置跟踪分支。"',
    '"Recurse checkout on submodules when switching the root repository."':
        '"切换根仓库时递归检出子模块。"',
    '"Limit file operations to the vault"': '"将文件操作限制在库内"',
    '"Limit status, staging, unstaging, discarding, and submodule updates to the vault where possible. Configured auto commit globs take precedence for automatic staging. Repository history and remote actions remain repository-wide."':
        '"尽可能将状态、暂存、取消暂存、放弃更改和子模块更新限制在库内。已配置的自动提交 glob 在自动暂存时优先。仓库历史和远程操作仍作用于整个仓库。"',
    '"One repository-relative Git glob per line, with / as the separator. For example, scripts/** matches a folder and **/*.tmp matches files anywhere. An empty include list stages no unstaged files."':
        '"每行一个相对于仓库的 Git glob，使用 / 作为分隔符。例如 scripts/** 匹配一个文件夹，**/*.tmp 匹配任意位置的文件。包含列表为空时不暂存任何未暂存文件。"',
    '"How to integrate remote commits."': '"如何整合远程提交。"',
    '"Auto-stash changes when rebasing"': '"变基时自动暂存更改"',
    '"Stash local changes before rebasing and restore them afterward. Restoring may produce conflicts."':
        '"在变基前暂存本地更改，之后再恢复。恢复时可能产生冲突。"',
    '"Choose which side to favor when pulling remote changes."':
        '"选择拉取远程更改时倾向哪一方。"',
    '"Show merge conflict resolution"': '"显示合并冲突解决"',
    '"Choose where conflict highlights and resolution buttons appear."':
        '"选择冲突高亮和解决按钮出现的位置。"',
    '"Show line changes in the status bar"': '"在状态栏显示行更改"',
    '"Split mode creates an editable diff in the editor, which may differ from Git\'s diff."':
        '"分屏模式在编辑器中创建可编辑的差异，可能与 Git 的差异不同。"',
    '"Show author"': '"显示作者"',
    '"Show the commit author in the history view."':
        '"在历史记录视图中显示提交作者。"',
    // 下拉选项标签与说明链接文本
    '"Exclude matches"': '"排除匹配"',
    '"Include matches"': '"包含匹配"',
    '"Moment.js documentation"': '"Moment.js 文档"',
    '"Feature guide and quick examples"': '"功能指南和快速示例"',
    // 编辑器/行作者信息的补充说明
    '"By default (deactivated), each line only shows the newest commit where it was changed."':
        '"默认情况下（未启用），每行仅显示最近修改它的提交。"',
    '"Hide everything, to only show the age-colored sidebar."':
        '"隐藏所有内容，仅显示按年龄着色的侧边栏。"',
    '"The CSS color of the gutter text."': '"侧边栏文本的 CSS 颜色。"',
    "\"Whitespace and newlines are interpreted as part of the document and in changes by default (hence not ignored). This makes the last line being shown as 'changed' when a new subsequent line is added, even if the previously last line's text is the same.\"":
        '"默认情况下，空白和换行被视为文档及其更改的一部分（因此不会被忽略）。这会导致在新的一行添加后，原先的最后一行即使在文本相同的情况下也显示为“已更改”。"',
    "\"If you don't care about purely-whitespace changes (e.g. list nesting / quote indentation changes), then activating this will provide more meaningful change detection.\"":
        '"如果您不在意纯空白的更改（例如列表嵌套／引用缩进变化），启用此项将提供更有意义的更改检测。"',
    "\"Supports 'rgb(r,g,b)', 'hsl(h,s,l)', hex (#) and named colors (e.g. 'black', 'purple'). Color preview: \"":
        '"支持 \'rgb(r,g,b)\'、\'hsl(h,s,l)\'、十六进制（#）和命名颜色（例如 \'black\'、\'purple\'）。颜色预览："',
    // 2.45.0：克隆仓库合并窗口（CloneModal）
    '"Clone repository"': '"克隆仓库"',
    '"Remote URL"': '"远程 URL"',
    '"Destination folder"': '"目标文件夹"',
    '"e.g. Projects/Notes"': '"例如 Projects/Notes"',
    '"Choose an empty or new folder inside the vault."':
        '"请选择库内的一个空文件夹或新文件夹。"',
    '"Clone into the vault root"': '"克隆到库根目录"',
    '"Clone depth"': '"克隆深度"',
    '"Leave blank for full history"': '"留空表示完整历史"',
    '"Choose an answer"': '"请选择"',
    '"Enter a vault-relative folder without \'..\'."':
        '"请输入相对于库的文件夹路径，不能包含 \'..\'。"',
    '"Clone depth must be a positive whole number."': '"克隆深度必须是正整数。"',
    // 2.45.0：提交信息窗口显示待提交文件
    '"Automatic commit message"': '"自动提交信息"',
    '"Type your commit message or leave empty to cancel"':
        '"输入提交信息，留空则取消"',
};

// 需要特殊处理的模板字符串（包含换行等）
const TEMPLATE_TRANSLATIONS = [
    {
        // file/files 替换
        search: /"untracked file"/g,
        replace: '"未跟踪文件"',
    },
    {
        search: /"tracked file"/g,
        replace: '"已跟踪文件"',
    },
    // ========== file/files 安全上下文替换 ==========
    // 只替换 UI 可见的 pluralization 模式，不影响 isomorphic-git 的 type:"file"
    {
        search: /==1\?"file":"files"/g,
        replace: '==1?"个文件":"个文件"',
    },
    {
        search: /== 1 \? "file" : "files"/g,
        replace: '== 1 ? "个文件" : "个文件"',
    },
    // ========== 动态模板字符串翻译 ==========
    {
        // Auto ${n} interval (minutes)
        search: /setName\(`Auto \$\{n\} interval \(minutes\)`\)/g,
        replace: "setName(`自动${n}间隔（分钟）`)",
    },
    {
        // Auto ${n} after stopping file edits
        search: /setName\(`Auto \$\{n\} after stopping file edits`\)/g,
        replace: "setName(`停止编辑文件后自动${n}`)",
    },
    {
        // Auto ${n} after latest commit
        search: /setName\(`Auto \$\{n\} after latest commit`\)/g,
        replace: "setName(`最新提交后自动${n}`)",
    },
    {
        // Auto ${n} only staged files
        search: /setName\(`Auto \$\{n\} only staged files`\)/g,
        replace: "setName(`自动${n}仅暂存文件`)",
    },
    {
        // Specify custom commit message on auto ${n}
        search: /setName\(`Specify custom commit message on auto \$\{n\}`\)/g,
        replace: "setName(`指定自动${n}的自定义提交信息`)",
    },
    {
        // Commit message on auto ${n}
        search: /setName\(`Commit message on auto \$\{n\}`\)/g,
        replace: "setName(`自动${n}的提交信息`)",
    },
    {
        // changes every X minutes
        search: /changes every X minutes\. Set to 0 \(default\) to disable\. \(See below setting for further configuration!\)/g,
        replace:
            "每 X 分钟更改一次。设置为 0（默认值）以禁用。（请参阅下方的设置以进行进一步配置！）",
    },
    {
        // If turned on, sets last auto ${n} timestamp
        search: /If turned on, sets last auto \$\{n\} timestamp to the latest commit timestamp\. This reduces the frequency of auto \$\{n\} when doing manual commits\./g,
        replace:
            "如果启用，将上次自动${n}时间戳设置为最新提交时间戳。这可以减少手动提交时自动${n}的频率。",
    },
    {
        // If turned on, only staged files are committed
        search: /If turned on, only staged files are committed on \$\{n\}\. If turned off, all changed files are committed\./g,
        replace:
            "如果启用，则只有暂存的文件会在${n}时提交。如果禁用，所有更改的文件都会被提交。",
    },
    {
        // Committed message
        search: /`Committed\$\{[^}]+\} \$\{[^}]+\}\s*\$\{[^}]+\s*\? "file" : "files"\s*\}`/g,
        replace:
            '`已提交${roughly ? " 约" : ""} ${committedFiles} ${committedFiles == 1 ? "个文件" : "个文件"}`',
    },
    {
        // Pushed to remote
        search: /`Pushed to remote`/g,
        replace: "`已推送到远程`",
    },
    {
        // Pushed X file(s) to remote
        search: /`Pushed \$\{pushedFiles\} \$\{pushedFiles == 1 \? "file" : "files"\} to remote`/g,
        replace:
            '`已推送 ${pushedFiles} ${pushedFiles == 1 ? "个文件" : "个文件"} 到远程`',
    },
    // ========== 从123.txt提取的模板字符串 ==========
    {
        // Sets the relative path to the vault
        search: /Sets the relative path to the vault from which the Git binary should be executed\./g,
        replace: "设置执行 Git 二进制文件的仓库相对路径。",
    },
    {
        // Corresponds to the GIT_DIR
        search: /Corresponds to the GIT_DIR environment variable\. Requires restart of Obsidian to take effect\./g,
        replace: "对应于 GIT_DIR 环境变量。需要重新启动 Obsidian 才能生效。",
    },
    {
        // Committed message
        search: /Committed\$\{h\?" approx\.":""\} \$\{d\} \$\{d==1\?"文件":"文件"\}/g,
        replace: '已提交${h?" 约":""} ${d} ${d==1?"个文件":"个文件"}',
    },
    {
        // The commit hash, author name and authoring date
        search: /The commit hash, author name and authoring date can all be individually toggled\.<\/br>Hide everything, to only show the age-colored sidebar\./g,
        replace:
            "提交哈希、作者名称和创作日期都可以单独切换。</br>隐藏所有内容，仅显示按年龄着色的侧边栏。",
    },
    {
        // Set the style for the diff view
        search: /Set the style for the diff view\. Note that the actual diff in "分屏" mode is not generated by Git, but the editor itself instead so it may differ from the diff generated by Git\. One advantage of this is that you can edit the text in that view\./g,
        replace:
            '设置差异视图的样式。请注意，"分屏"模式下的实际差异不是由 Git 生成的，而是由编辑器本身生成的，因此可能与 Git 生成的差异不同。这样做的一个优点是您可以在该视图中编辑文本。',
    },
    {
        // Most of the time you want to push after committing
        // 注意：不能在 replace 中引用 minified 变量名，它们每次构建都会变化
        search: /Most of the time you want to push after committing\. Turning this off turns a commit-and-sync action into commit \$\{[^}]+\}only\. It will still be called commit-and-sync\./g,
        replace:
            '大多数情况下，您希望在提交后推送。关闭此项将使提交并同步操作变为仅提交。它仍将被称为提交并同步。',
    },
    {
        // On commit-and-sync, pull commits as well
        search: /On commit-and-sync, pull commits as well\. Turning this off turns a commit-and-sync action into commit \$\{[^}]+\}only\./g,
        replace:
            '在提交并同步时，同时拉取提交。关闭此项将使提交并同步操作变为仅提交。',
    },
    // ========== 从123.txt提取的更多模板字符串 ==========
    {
        // Feature guide and quick examples
        search: />Feature guide and quick examples<\//g,
        replace: ">功能指南和快速示例<",
    },
    {
        // "提交并同步" and "pull" takes care of submodules
        search: /"提交并同步" and "pull" takes care of submodules\. Missing features: Conflicted files, count of pulled\/pushed\/committed files\. Tracking branch needs to be set for each submodule\./g,
        replace:
            '"提交并同步"和"拉取"会处理子模块。缺失的功能：冲突文件、已拉取/已推送/已提交文件的计数。每个子模块都需要设置跟踪分支。',
    },
    {
        // only required if the Git repository is below the vault root directory
        search: /only required if the Git repository is below the vault root directory\./g,
        replace: "仅当 Git 仓库位于仓库根目录下方时才需要。",
    },
    {
        // Debugging and logging
        search: /Debugging and logging:/g,
        replace: "调试和日志：",
    },
    {
        // Requires the ${n} interval not to be 0.
        search: /Requires the \$\{n\} interval not to be 0\./g,
        replace: "要求${n}间隔不为 0。",
    },
    {
        // If turned on, do auto ${n} every X minutes after stopping file edits
        search: /If turned on, do auto \$\{n\} every \$\{[^}]+\} after stopping file edits\./g,
        replace:
            "如果启用，将在停止编辑文件后自动${n}。",
    },
    {
        // This also prevents auto ${n} while editing a file
        search: /This also prevents auto \$\{n\} while editing a file\. If turned off, it's independent from the last file edit\./g,
        replace:
            "这也可以防止在编辑文件时自动${n}。如果关闭，它与上次文件编辑无关。",
    },
    {
        // Specify custom date format. E.g. (partial match for already translated part)
        search: /Specify custom date format\. E\.g\./g,
        replace: "指定自定义日期格式。例如：",
    },
    {
        // Add "暂存", "取消暂存" and "添加到 .gitignore" actions to the file menu
        search: /Add "暂存", "取消暂存" and "添加到 \.gitignore" actions to the file menu\./g,
        replace:
            '将"暂存"、"取消暂存"和"添加到 .gitignore"操作添加到文件菜单。',
    },
    {
        // Mostly used to set the path to the Git repository
        search: /Mostly used to set the path to the Git repository,/g,
        replace: "主要用于设置 Git 仓库路径，",
    },
    {
        // You can always see the logs of this and every other plugin by opening the console with
        search: /You can always see the logs of this and every other plugin by opening the console with/g,
        replace:
            "您始终可以通过打开控制台来查看此插件和所有其他插件的日志，方法是",
    },
    {
        // for more formats.
        search: /for more formats\./g,
        replace: "了解更多格式。",
    },
    {
        // Staged Changes (no quotes in HTML)
        search: />Staged Changes</g,
        replace: ">已暂存的更改<",
    },
    {
        // which is (Chinese comma)
        search: /， which is 仅当/g,
        replace: "，仅当",
    },
    {
        // Use "\\" instead of "/" on Windows.
        search: /Use "\\\\" instead of "\/" on Windows\./g,
        replace: '在 Windows 上使用 "\\\\" 代替 "/"。',
    },
    // ========== 上游 2.43.0 新声明式设置：动态名称/描述 ==========
    // 说明：构建产物中的插值变量会被 minify 重命名，故用捕获组 (\$\{[^}]+\}) + $1
    // 保留原始插值表达式，避免硬编码 minified 变量名（参见 Sync_i18n.md 第 5 节）。
    {
        // Auto ${automatic} interval (minutes)
        search: /`Auto (\$\{[^}]+\}) interval \(minutes\)`/g,
        replace: "`自动$1间隔（分钟）`",
    },
    {
        // Auto ${automatic} after stopping file edits
        search: /`Auto (\$\{[^}]+\}) after stopping file edits`/g,
        replace: "`自动$1停止编辑文件后`",
    },
    {
        // Requires the ${automatic} interval not to be 0. ...
        search: /`Requires the (\$\{[^}]+\}) interval not to be 0\. Waits for file edits to stop before the next auto (\$\{[^}]+\})\.`/g,
        replace: "`要求$1间隔不为 0。会等待文件编辑停止后再进行下一次自动$2。`",
    },
    {
        // Start the automatic ${automatic} timer from the latest commit
        search: /`Start the automatic (\$\{[^}]+\}) timer from the latest commit`/g,
        replace: "`从最新提交开始自动$1计时`",
    },
    {
        // Sets the last auto ${automatic} timestamp ...
        search: /`Sets the last auto (\$\{[^}]+\}) timestamp to the latest commit timestamp, reducing the frequency after manual commits\.`/g,
        replace: "`将上次自动$1的时间戳设为最新提交的时间戳，减少手动提交后的自动$1频率。`",
    },
    {
        // Auto ${automatic} glob mode
        search: /`Auto (\$\{[^}]+\}) glob mode`/g,
        replace: "`自动$1 glob 模式`",
    },
    {
        // Globs for auto ${automatic}
        search: /`Globs for auto (\$\{[^}]+\})`/g,
        replace: "`自动$1的 glob 列表`",
    },
    {
        // Commit message on auto ${automatic}
        search: /`Commit message on auto (\$\{[^}]+\})`/g,
        replace: "`自动$1的提交信息`",
    },
    {
        // ...${automatic} 变化描述模板：... changes every X minutes. Set to 0 to disable.
        search: /} changes every X minutes\. Set to 0 to disable\./g,
        replace: "} 每 X 分钟更改一次。设置为 0 以禁用。",
    },
    {
        // 三元表达式内 "Commit"（短字符串，需上下文精确匹配）
        search: /differentIntervalCommitAndPush\?"Commit":"提交并同步"/g,
        replace: 'differentIntervalCommitAndPush?"提交":"提交并同步"',
    },
    // ========== 设置页面标题（page 名称 + 描述整段匹配，规避短字符串误替换） ==========
    {
        search: /name:"Commit",desc:"Commit messages and placeholders\."/g,
        replace: 'name:"提交",desc:"提交信息与占位符。"',
    },
    {
        search: /name:"Sync",desc:"Pull, merge, and commit-and-sync behavior\."/g,
        replace: 'name:"同步",desc:"拉取、合并和提交并同步行为。"',
    },
    {
        search: /name:"Editor",desc:"Merge conflict resolution, hunk controls, and line author information\."/g,
        replace: 'name:"编辑器",desc:"合并冲突解决、代码块控制和行作者信息。"',
    },
    {
        search: /name:"Views",desc:"History, source control, and diff views\."/g,
        replace: 'name:"视图",desc:"历史记录、源代码管理和差异视图。"',
    },
    {
        search: /name:"Interface",desc:"Notifications, status bar, and file menu\."/g,
        replace: 'name:"界面",desc:"通知、状态栏和文件菜单。"',
    },
    {
        search: /name:"Identity",desc:"Authentication and commit author\."/g,
        replace: 'name:"身份",desc:"认证与提交作者。"',
    },
    // ========== 分组标题（短词，用上下文精确匹配） ==========
    {
        search: /heading:"Pull"/g,
        replace: 'heading:"拉取"',
    },
    {
        search: /heading:"Debugging"/g,
        replace: 'heading:"调试"',
    },
    // ========== 多行提交信息窗口（Modal，上游 #1239） ==========
    {
        // 主按钮 "Commit"（需结合按钮上下文，避免全局替换短字符串）
        search: /\{cls:"mod-cta",text:"Commit",attr:/g,
        replace: '{cls:"mod-cta",text:"提交",attr:',
    },
    {
        // 取消按钮（"Cancel" 短字符串禁止全局替换，仅在此按钮上下文翻译）
        search: /createEl\("button",\{text:"Cancel"\}\)/g,
        replace: 'createEl("button",{text:"取消"})',
    },
    {
        search: /`Expected a vault-relative path: "(\$\{[^}]+\})"`/g,
        replace: "`应使用相对于 Obsidian 库的路径，实际收到：“$1”`",
    },
    // ========== Git 无输出超时提示 ==========
    {
        // `Git command timed out after ${x} second${...} without output. ...`
        // 只保留秒数插值；英文复数后缀插值在中文中无意义，直接省略。
        search: /`Git command timed out after (\$\{[^}]+\}) second\$\{[^}]+\} without output\. Check for pending authentication, a locked SSH agent, or an unreachable remote\. Increase or disable the Git inactivity timeout in settings if needed\.`/g,
        replace: "`Git 命令连续 $1 秒无输出后超时。请检查是否有等待中的认证、被锁定的 SSH agent 或无法访问的远程仓库。如有需要，请在设置中调整 Git 无输出超时时间。`",
    },
    // ========== 2.45.0：克隆仓库合并窗口（CloneModal） ==========
    {
        // `Does the remote repository contain ${configDir} at its root?`
        search: /`Does the remote repository contain (\$\{[^}]+\}) at its root\?`/g,
        replace: "`远程仓库的根目录下是否包含 $1 文件夹？`",
    },
    {
        // `Delete my local ${configDir} folder, including all settings and plugins, before cloning.`
        search: /`Delete my local (\$\{[^}]+\}) folder, including all settings and plugins, before cloning\.`/g,
        replace: "`在克隆前删除我本地的 $1 文件夹，包括所有设置和插件。`",
    },
    {
        // 根目录安全确认下拉选项 ["", "No", "Yes"]；选项值由变量赋值，翻译文本不影响判断逻辑
        search: /\["","No","Yes"\]/g,
        replace: '["","否","是"]',
    },
    {
        // 提交按钮：deleteConfig ? "Delete settings and clone" : "Clone"
        search: /\?"Delete settings and clone":"Clone"/g,
        replace: '?"删除设置并克隆":"克隆"',
    },
    {
        // 取消按钮（带 type 属性，与上方多行提交窗口的按钮上下文不同）
        search: /\{text:"Cancel",type:"button"\}/g,
        replace: '{text:"取消",type:"button"}',
    },
    // ========== 2.45.0：提交信息窗口显示待提交文件 ==========
    {
        // `Changes to commit (${count})`
        search: /`Changes to commit \((\$\{[^}]+\})\)`/g,
        replace: "`待提交的更改（$1）`",
    },
    {
        // `${n} staged file${...} outside the vault`；英文复数后缀插值在中文中无意义，直接省略
        search: /`(\$\{[^}]+\}) staged file\$\{[^}]+\} outside the vault`/g,
        replace: "`$1 个已暂存文件位于库外`",
    },
];

function applyTranslations() {
    const mainJsPath = join(__dirname, "..", "main.js");

    console.log("正在应用中文翻译...");

    let content = readFileSync(mainJsPath, "utf-8");
    let replaceCount = 0;

    // 应用简单字符串替换
    for (const [english, chinese] of Object.entries(TRANSLATIONS)) {
        if (content.includes(english)) {
            content = content.split(english).join(chinese);
            replaceCount++;
        }
    }

    // 应用模板字符串替换
    for (const { search, replace } of TEMPLATE_TRANSLATIONS) {
        const matches = content.match(search);
        if (matches) {
            content = content.replace(search, replace);
            replaceCount += matches.length;
        }
    }

    writeFileSync(mainJsPath, content, "utf-8");

    console.log(`✅ 翻译完成！已替换 ${replaceCount} 个字符串。`);
}

export { applyTranslations };
