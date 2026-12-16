# Kubai Icons for NSGo

[![CI](https://github.com/kubai087/kubai-icons/actions/workflows/ci.yml/badge.svg)](https://github.com/kubai087/kubai-icons/actions/workflows/ci.yml)
[![Go Reference](https://pkg.go.dev/badge/github.com/kubai087/kubai-icons/packages/nsgo/kubai.svg)](https://pkg.go.dev/github.com/kubai087/kubai-icons/packages/nsgo/kubai)

[English](README.md) · 简体中文

[Kubai Icons](https://icons.kubai.design/) 的 3,100 多个分层图标，用于 [NSGo](https://github.com/nsgo-dev/nsgo) 原生界面。悬停时的动效和网页版一致：文件夹打开，信封拆开，日历翻到第二天。图标经 NSGo 由系统绘制，不用 WebView，NSGo 支持的平台都能使用。

生成器和运行时的核心部分与 [Kubai Icons for MyGo](../mygo) 共用，后者由 [@houko](https://github.com/houko) 开发。

## 线性与双色图标

```go
import (
    "github.com/kubai087/kubai-icons/packages/nsgo/line"
    "github.com/kubai087/kubai-icons/packages/nsgo/duotone"
)
```

```go
outline := line.Camera().View(line.Options{Size: 24})
filled := line.Camera().View(line.Options{Size: 24, Fill: true})
twoTone := duotone.Camera().View(duotone.Options{Size: 24})
```

两个子包都支持悬停动画。线性图标支持常规线宽（2）的描边和填充两种样式。用 `Color` 设置主色，双色图标的浅色默认由主色生成，也可以用 `Light` 指定。用 `Still: true` 关闭自动悬停，或用 `SVG(options, false)` 获取静态图标。

NSGo 用纯色绘制遮罩留白。请将 `Background` 设为所在表面的颜色（默认白色）。透明、渐变或图片背景下可能出现色块。

## 安装

```sh
go get github.com/kubai087/kubai-icons/packages/nsgo/kubai@latest
```

需要 Go 1.27.5 和 NSGo v0.6.0 或更高版本。模块的版本号与 npm 包一致（标签为 `packages/nsgo/vX.Y.Z`），同一版本对应同一次 Kubai Icons 发布里的图标。

## 用法

每个图标是一个函数，返回共享的 `*kubai.Icon`。`View` 返回一个节点，显示图标，鼠标悬停时播放动效：

```go
import (
	"github.com/kubai087/kubai-icons/packages/nsgo/kubai"
	"github.com/nsgo-dev/nsgo/core"
)

func sidebarRow(cx *core.Scope) core.Node {
	return core.View{Class: "flex-row items-center gap-2", Children: []core.Node{
		kubai.Folder().View(kubai.Options{Size: 24}),
		core.Text{Content: "Documents"},
	}}
}
```

函数名是图标 id 的驼峰写法：`folder-plus` 是 `FolderPlus`，`wifi-off` 是 `WifiOff`。每个基础图标后面跟着它带角标的组合版（`FolderCheck`、`BellX`），有斜杠版的还带一个 `-off` 版。

### Options

| 字段 | 作用 |
|---|---|
| `Size` | 图标画布的边长，单位为点，默认 24。投影会略超出这个范围，但不占布局空间。 |
| `Color`、`ColorFunc` | 主色，图标的所有颜色都由它推导，默认 `kubai.DefaultColor`（#5393FF）。`ColorFunc` 变化时图标随之更新，适合跟随主题。 |
| `Variant` | `kubai.Color`，或清透风格 `kubai.Soft`。 |
| `BadgeColor`、`SemanticBadge` | 角标圆盘的颜色，或使用各角标自带的语义色：加是绿色，删是红色。 |
| `Hovered` | 一个函数，动效按它的值播放，相当于悬停，让父元素来驱动，比如鼠标所在的按钮。 |
| `Still` | 不响应鼠标。 |
| `Active` | 一个函数，给出点击切换类图标（`Icon.Tap()`，比如书签）的选中状态。 |
| `NoShadow` | 不画投影。 |
| `Label` | 给辅助技术的名称；不设置时视为装饰元素。 |
| `TestID` | 图标视图在 `nsgotest` 里的名称。 |

动效按屏幕刷新逐帧推进；系统要求减少动态效果时，直接跳到结束状态。画布、菜单图标、托盘图标这类地方，用 `Icon.SVG(options, hovered)` 取静止状态或悬停结束状态的 `*core.SVG`（不含投影）。

没用到的图标不会进入可执行文件。一个基础图标和它的组合版共用一块压缩数据，第一次显示其中任意一个时才解码。`all` 包按名称列出全部图标，适合图库和选择器；导入它会保留所有图标。

## 图库

```sh
go run github.com/kubai087/kubai-icons/packages/nsgo/examples/gallery@latest
```

可以选分类、主色和清透风格，鼠标悬停播放动效。它的测试在真实平台上运行时（`nsgo test -target macos ./examples/gallery`）会保存每一步的截图。

## 实现原理

图标数据由 [`packages/go/generate.mjs`](../go/generate.mjs) 生成：用本库自己的代码沿动效在关键帧处渲染每个图标，关键帧的位置保证帧间线性插值与实际动效的误差不超过 0.04 个画布单位，结果存成带数字槽位的模板。运行时，视图按本库的曲线（460 ms，`cubic-bezier(.22, 1, .36, 1)`）分 64 级推进进度，对槽位插值，算出颜色，再通过 `SVGView` 交给 NSGo 的 SVG 渲染器。

## 与网页版的差异

NSGo 的 SVG 渲染器不支持遮罩和滤镜，因此：

- 图标里用到的遮罩（描边只保留外侧一半，以及角标周围的空隙）由生成器转换成裁剪路径（[`packages/go/masks.mjs`](../go/masks.mjs)）。逐像素对比，9,468 个带遮罩的姿态里有 9,464 个完全一致。有两个图标不同：UFO 的光束在末端直接截止，不再渐隐；`shuffle` 的两支箭头交叉处没有空隙。
- 投影是图标视图上的 drop-shadow 滤镜，偏移、模糊和不透明度与本库一致，取自整个图标的轮廓。
- 图形顶边那道很淡的内高光省略了。

图标里的文字保留为文字，由系统的文字引擎绘制。

## 重新生成

在仓库根目录运行：

```sh
node packages/go/generate.mjs --target nsgo
(cd packages/nsgo && go test ./...)
```

修改图标的 PR 不需要提交生成文件：CI 会重新生成并测试，每次发布的版本 PR 会提交它们。

## 许可

图标和代码都采用 MIT 协议（[LICENSE](LICENSE)）。生成器和共用的运行时来自 yldm-tech 的 Kubai Icons for MyGo，同样采用 MIT 协议。
