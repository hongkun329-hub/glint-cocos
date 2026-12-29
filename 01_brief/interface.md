# 工程约定

## 分发与启动

将 02_starter 复制到空文件夹，保持内部结构不变，在 Microsoft Edge 中直接打开 index.html。页面显示蓝角、赤角、倒计时和招式表时表示引擎和素材已加载。点开战后，方向、格挡和拳键可在提示栏显示输入预览。初始版本只推进输入计数，不产生移动、伤害或倒计时，因此和正式战斗测试不相符属于预期。完成逻辑后移除 scaffold 标记及 index.html 中的练习提示。

| 位置 | 作用 |
|---|---|
| index.html | UTF-8 页面、按钮、状态、血条、招式表和画布。按 vendor/cocos.js、bout.js、harbor.js 的顺序加载。 |
| ring.css | 桌面与横竖屏的布局、焦点、投影和低动态偏好。 |
| bout.js | 不依赖 DOM 的战斗模型。浏览器暴露 HarborBout，Node 通过 module.exports 引入同一对象。 |
| harbor.js | Cocos Scene、Layer、Sprite、Texture2D、定步累积、键盘与指针处理、程序绘制及 HUD。主循环经 Cocos 调度器执行。 |
| vendor | 固定引擎、来源和原许可。无需 Creator 编辑器、包管理器或 CDN。 |

## 规则接口

| 调用 | 返回和行为 |
|---|---|
| fresh() | 新建完全独立的初始状态。 |
| toggle(s) | ready 或 pause 进入 fight，fight 进入 pause，都会清空输入并返回 true。终局返回 false。再战由上层 fresh 后开战。 |
| control(s,key,down=true) | 仅在 fight 接受输入。left、right、guard 记录按住或松开。jab、hook 只在按下时写缓冲。被采用返回 true，无效输入返回 false。 |
| release(s) | 清空持续输入、攻击缓冲和剩余寿命，不改变战斗方位。 |
| step(s) | 就地推进一个输入帧，成功返回 true。若非 fight 则保持原值并返回 false。不得读取墙钟、随机数或屏幕尺寸。 |
| swing(u)、locked(u)、active(u) | 分别判断拳手是否出拳、动作是否锁定及本时刻能否接触。active 会排除本招已经命中过的情形。 |
| dist(s)、duration、moves、route | 返回赤蓝横坐标差，或提供局长、动作配置和赤角出招序列。 |

调用例写在这里。请在自己的工程目录使用 Node 22 运行。

```js
const g = require('./bout.js')
const s = g.fresh()
g.toggle(s)
for (let f = 1; f <= 123; ++f) {
  if (f === 117) g.control(s, 'guard', true)
  g.step(s)
}
console.log(s.phase, s.frame, s.tick, s.p.hp, s.event?.kind)
```

按规格完成后，依次输出 fight、123、122、100、parry。可用空格或开战按钮确认浏览器采用同一批状态。

## 关键字段

- s.phase 取 ready、fight、pause、won、lost 或 draw。s.reason 在结束前为空字符串，结束后为 KO 或 time。frame、tick、freeze 的含义见 [战斗规格](rules.md)。
- s.p 和 s.e 对应蓝角和赤角。每位包括位置 x、朝向 face、体力 hp、动作 action、年龄 t、动作持续限制 wait、前摇 wind、有效期 active、收招 rest、接触标记 done、剩余击退 vx、受击高亮 flash、追击窗口 follow、追击标记 linked、连续防御时长 guardAge 和累计步程 step。
- action 取 idle、walk、guard、jab、hook、stun、parried 或 recoil。攻击和受限状态的切换要从零计龄。换状态时清零防守年龄与追击标记。重新出拳要重置本招的接触标记。
- keys 记录 left、right、guard 三个布尔值。buffer 为空字符串或 jab、hook。ttl 记录缓冲剩余行动帧。attackIdx、think、habit、streak、read 分别为赤角出招索引、等待步数、上次接触的蓝角拳种、重复次数、当前预判拳种。
- 每次接触只发一个事件。serial 初始为 0，有新接触时加一。event 起初为 null，之后保留最近一次接触。事件包含 kind、byPlayer、k、damage、x、y、n、tick。kind 使用 strike、chain、block、parry 或 read。k 为攻击类型，n 与 serial 相同。x 与 y 是用于绘制效果的位置，无须参与伤害计算。
- stats 中 landed 统计蓝角正常命中次数，含后续追击。chains、blocks、parries、taken 分别统计成功追击、蓝角普通格挡、蓝角完美格挡及蓝角直接挨打次数。
- 保留原按钮 id 和 #ring 的 data-phase、data-frame、data-tick、data-p、data-e、data-parries、data-chains、data-left、data-right、data-guard、data-blue-x、data-red-x 观察字段。计时和体力还应能在可见 UI 中读出。

## 交回答题结果前

确认只复制自己的成品目录也能运行。不要依赖上一级文件夹，不要携带本机绝对路径、个人信息或调试凭据。若自行替换资源，附上文件来源、作者和许可说明。可在完成上述功能的基础上改进动作表现，保留无震屏、无粒子时仍可理解的反馈。
