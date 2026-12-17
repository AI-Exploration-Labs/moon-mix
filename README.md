# MoonMix · 星夜调色铺

一款有 60 关的倒水排序小游戏。可以直接在浏览器离线玩，也可以导入微信开发者工具调试。

## 在电脑上直接玩

用资源管理器打开 `D:\code\MoonMix\outputs`，双击 [星夜调色铺.html](./outputs/星夜调色铺.html)。如果系统询问打开方式，选择 Chrome 或 Edge。无需安装 Node.js、运行 npm 或启动服务器。

也可以在任意 PowerShell 窗口执行以下命令，用默认应用打开游戏。

```powershell
Invoke-Item -LiteralPath 'D:\code\MoonMix\outputs\星夜调色铺.html'
```

**第一步**先点左上角的瓶子，再点左下角的空瓶，黄色药水就会倒过去。也可以直接拖动。之后只能往空瓶或顶层同色且有空间的瓶子里倒。把每种颜色分别装满一瓶就能过关。

| 快捷键 | 操作 |
| --- | --- |
| `Z` | 撤销上一步 |
| `H` | 显示下一步提示 |
| `R` | 重玩本关 |
| `Esc` | 取消选瓶或关闭设置等弹窗 |

[查看游戏画面](./outputs/星夜调色铺-试玩画面.png) · [查看详细玩法和源码说明](./outputs/MoonMix/README.md)

## 在微信开发者工具中启动

**导入目录为 `D:\code\MoonMix\outputs\MoonMix`。** 选中后应能直接看到 `game.js`、`game.json` 和 `project.config.json`。

1. 打开微信开发者工具，登录后选择导入项目。
2. 选择上面的目录，确认项目类型为「小游戏」。
3. [项目配置](./outputs/MoonMix/project.config.json) 中的 `touristappid` 是占位值。如果工具提供测试身份，可以先用它调试。需要真机预览或上传时，填写有相应权限的微信小游戏 AppID。
4. 点击「编译」，在模拟器中检查选瓶、倒水和撤销。要在手机上运行，点击「预览」并按提示用微信扫码。

微信入口 `game.js` 依赖微信提供的 `wx` 接口。直接执行 `node game.js` 会出现 `wx is not defined`。

## 修改源码后测试和打包

以下命令适用于 Windows PowerShell，已用 Node.js 22.23.1 验证。项目脚本只使用 Node.js 内置模块，无需执行 `npm install`。

### 运行测试

```powershell
Set-Location -LiteralPath 'D:\code\MoonMix\outputs\MoonMix'
node .\tools\check.js
```

脚本会逐关验证解法，并模拟微信触摸、存档恢复和解锁流程。当前版本通过时会输出以下两行。

```text
Verified all 60 levels and 1213 pours without extra bottles.
WeChat API simulation passed: startup, lifecycle, restore, undo, hints, touch, progression and ending.
```

模拟测试不覆盖微信真机上的画面、音频和系统按钮位置。

### 重新生成网页版

修改共享逻辑、素材或网页入口之后，执行以下命令。构建脚本会**覆盖** `outputs\星夜调色铺.html`，然后用默认应用打开它。已经打开的旧页面需要刷新。

```powershell
Set-Location -LiteralPath 'D:\code\MoonMix\outputs\MoonMix'
node .\tools\build.js
if ($LASTEXITCODE -eq 0) {
    Invoke-Item -LiteralPath '..\星夜调色铺.html'
}
```

微信版直接读取工程源码，修改后在微信开发者工具里重新编译即可。上面的脚本只更新 HTML，微信源码压缩包 `MoonMix-WeChat.zip` 不会同步更新。

## 常见问题

- **找不到项目配置文件**　检查导入路径末尾是否为 `outputs\MoonMix`。外层 `D:\code\MoonMix` 还包含试玩文件和开发过程文件。
- **修改代码后网页没有变化**　先重新打包，再刷新页面。网页版入口在 `tools/web.js`，微信入口在 `game.js`，两端共享 `src/` 下的逻辑和 `assets/` 下的素材。
- **提示找不到 node**　只试玩时直接打开 HTML 即可。需要开发时，安装 Node.js，重新打开 PowerShell，运行 `node --version` 检查。
- **换浏览器后进度消失**　浏览器和微信分别在本地保存进度。切换浏览器、移动 HTML、清除本地数据或限制本地存储，都可能影响存档读取。
