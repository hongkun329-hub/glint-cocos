# 雾港拳台　GLINT

一份中等难度的 Cocos 横版格斗开发题。蓝角依靠距离、招架时机和轻重拳组合击败会识别固定出拳习惯的赤角。比赛限时 45 个行动秒。

## 两分钟检查

1. 完整解压。在 Microsoft Edge 中打开根目录 index.html，可从同一页分别进入起始工程和参考成品。也可直接双击 [03_reference/index.html](03_reference/index.html)。不需要服务器、开发者模式或 Cocos Creator。
2. 点开战或按空格。按住 D 贴近，点 J 命中后快速按 K。对手抬手时留意头顶预告，在攻击命中前的最后一刻按 L 防守。H 打开招式表，Esc 关闭，空格继续。R 重开，F 切换简效。
3. 在本目录运行下方两条命令。第一条核验交付文件，第二条测试战斗规则和逐帧回放。成功退出码为 0，断言失败或文件损坏时非零退出。游戏本身无须 Node.js。

```sh
node verify.cjs
node 04_validation/qa.cjs
```

参考结果为 16 项通过、256912 次混合输入逐步检查。测试顺序为 G01 至 G16。题面里 G01 至 G11 是需求编号，测试编号和需求并非一一同号，按 [评分表](04_validation/playtest.md) 中的关联关系复核。

## 给出题人

**分发给作答者时只复制 01_brief 和 02_starter 两个文件夹。** 其余目录含参考实现、输入解法和评测记录。起始工程可独立运行，展示对战初态和按键预览。核心逻辑留给作答者。

| 需要核对的内容 | 查看位置 |
|---|---|
| 原始目标与逐项达标条件 | [题面](01_brief/brief.md) · [时序和数值](01_brief/rules.md) · [接口](01_brief/interface.md) |
| 独立起始工程 | [02_starter/index.html](02_starter/index.html) |
| 可玩参考成品 | [03_reference/index.html](03_reference/index.html) |
| 规则、按键、自动验收 | [qa.cjs](04_validation/qa.cjs) · [预设操作](04_validation/counter-inputs.csv) · [回放程序](04_validation/replay.cjs) |
| 人工及 Agent 试玩 | [目标、步骤、预期与 100 分评分表](04_validation/playtest.md) |
| 设计改版、开发轨迹、独立试玩与证据 | [复核记录](05_evidence/review.md) · [527 帧日志](05_evidence/counter.csv) · [截图](05_evidence/screens/) |
| 授权、第三方组件、文件校验 | [SOURCES.md](SOURCES.md) · [SHA256SUMS.txt](SHA256SUMS.txt) |

## 环境与可复现运行

已测 Windows 11 x64，系统版本 10.0.26100，Edge 155.0.4283.62，Node.js 22.22.2。Cocos2d-JS v3.12 的 HTML5 引擎已放在各自 vendor 目录。使用 Cocos 的 Scene、Layer、Sprite、Texture2D、渲染视图与调度器，战斗规则按 60 步每秒独立推进。无账号、网络运行依赖、包管理器、插件或商业字库要求。

```sh
node 04_validation/replay.cjs
node 04_validation/qa.cjs ./03_reference
```

第一条把 527 帧的 CSV 输出到标准输出。第二条可把最后一个参数替换为待测成品目录，目录内必须含遵守约定的 bout.js。缺省评测包内参考成品。单元测试用静止靶、定帧场景隔离拳距和同帧冲突，通关回放从标准初态开始，仅注入按键。对不熟悉的第三方工程，建议先在独立评测环境核查代码再运行。

### 可选浏览器回归

已测 Python 3.13.18 与 Playwright 1.66.1，使用已安装的 Microsoft Edge。手动试玩和 Node 验收不需要这两项。可选脚本需要启用 Python 断言。环境未装 Playwright 时可先在独立虚拟环境准备相应版本，之后验证过程仅访问本地工程。

```sh
python -m pip install playwright==1.66.1
python -B 04_validation/isolate.py
python -B 04_validation/edge.py
```

- isolate.py 将两份工程分别复制到含中文与空格的临时位置，用真实浏览器时钟在三个视口启动，验证键盘、暂停、重开、预览和引擎运行。结束后自动释放临时目录。
- edge.py 在独立浏览器上下文中禁用网络。以虚拟时间驱动浏览器帧回调，通过键盘或模拟触控事件复现窗口边界、暂停、对战和失败。默认不写文件。加 `--screens ../glint-checks` 可留存截图，`--project ./03_reference` 可指定成品目录。触控使用浏览器模拟，未对具体品牌手机作兼容承诺。
- 游戏始终从 file:// 入口运行。若空白，请确认已解压整包而非在压缩包内预览，确保浏览器允许本地 JavaScript，检查对应目录下的 vendor/cocos.js。若暂停后不能移动，合上招式表并点继续，再重新按下方向。目录校验失败时先从原 ZIP 重新解压，避免编辑器或版本管理软件改写换行。

## 交付校验

SHA256SUMS.txt 覆盖除清单本身外的所有交付文件，以未修改的解压内容为准。运行 verify.cjs 还会核对两份引擎摘要及 97 个模块的顺序。压缩包整体摘要需在外部核对。
