import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";
import { REPO } from "@/lib/site";

export const metadata = pageMeta({ title: "NSGo 动态图标", path: "/zh/docs/nsgo/", description: "添加 Kubai Icons 的 Go 模块，在桌面端、移动端和网页上的 NSGo 应用中原生绘制分层图标和悬停动效，不使用 Web View。" });

export default function Page() {
  return (
    <Prose>
      <Title lead={<>Kubai Icons for NSGo 是用于 <a href="https://github.com/nsgo-dev/nsgo">NSGo</a> 原生界面的 Go 模块。分层图标经 NSGo 由系统绘制，悬停动效与网页版相同，NSGo 支持的平台都能使用。它不使用 Web View。</>}>NSGo</Title>
      <p>它的生成器和运行时的核心部分与 <Link href="/zh/docs/mygo/">MyGo 软件包</Link>共用，后者由 <a href="https://github.com/houko">@houko</a>（小莫）开发。</p>
      <h2>安装</h2>
      <Code lang="bash" code="go get github.com/kubai087/kubai-icons/packages/nsgo/kubai@latest" />
      <p>需要 Go 1.27.5 和 NSGo v0.6.0 或更高版本。版本号与 npm 软件包一致，同一版本对应同一次 Kubai Icons 发布中的图标。</p>
      <p>模块包含<Link href="/zh/docs/customize/">分层图标</Link>的彩色和柔和两种变体，不包含双色和线性图标。</p>
      <h2>用法</h2>
      <p>每个图标是一个函数，返回 <code>*kubai.Icon</code>。<code>View</code> 返回一个节点，显示图标，指针悬停时播放动效：</p>
      <Code lang="go" code={`import (
	"github.com/kubai087/kubai-icons/packages/nsgo/kubai"
	"github.com/nsgo-dev/nsgo/core"
)

func sidebarRow(cx *core.Scope) core.Node {
	return core.View{Class: "flex-row items-center gap-2", Children: []core.Node{
		kubai.Folder().View(kubai.Options{Size: 24}),
		core.Text{Content: "Documents"},
	}}
}`} />
      <p>函数名是网站上的图标名称改写成 MixedCaps：<code>folder-plus</code> 是 <code>FolderPlus</code>，<code>wifi-off</code> 是 <code>WifiOff</code>。带角标和斜杠的图标也有各自的函数，例如 <code>FolderCheck</code> 和 <code>BellOff</code>。</p>
      <h2>Options</h2>
      <table>
        <thead><tr><th>字段</th><th>说明</th></tr></thead>
        <tbody>
          <tr><td><code>Size</code></td><td>宽高，单位为点，默认 24。投影会略超出这个范围，但不占布局空间。</td></tr>
          <tr><td><code>Color</code></td><td>主色，默认 <code>kubai.DefaultColor</code>（#5393FF）。图标的所有颜色都由它推导，与网页版相同。</td></tr>
          <tr><td><code>ColorFunc</code></td><td>返回主色的函数。返回值变化时图标随之更新，例如跟随主题。</td></tr>
          <tr><td><code>Variant</code></td><td><code>kubai.Color</code>（默认）或 <code>kubai.Soft</code>，与网页版的变体相同。</td></tr>
          <tr><td><code>BadgeColor</code></td><td>角标圆底的颜色。不设置时为深灰色。</td></tr>
          <tr><td><code>SemanticBadge</code></td><td>改为按含义给角标上色：添加是绿色，删除是红色。</td></tr>
          <tr><td><code>Hovered</code></td><td>一个函数，动效按它的返回值播放：返回 true 时，图标像被指针悬停一样播放动效。按钮等父元素可以用它来控制图标。</td></tr>
          <tr><td><code>Still</code></td><td>无论指针怎样移动都保持静止。<code>Hovered</code> 仍然可以让它播放动效。</td></tr>
          <tr><td><code>Active</code></td><td>一个函数，返回点击切换类图标的选中状态，例如已收藏的书签。<code>Icon.Tap()</code> 返回图标是否可以点击切换。</td></tr>
          <tr><td><code>NoShadow</code></td><td>不画投影。</td></tr>
          <tr><td><code>Label</code></td><td>无障碍标签。不设置时，图标视为装饰，辅助技术会忽略它。</td></tr>
          <tr><td><code>TestID</code></td><td>图标视图在 <code>nsgotest</code> 中的名称。</td></tr>
        </tbody>
      </table>
      <p>动效时长 460 ms，曲线与网页版相同，按屏幕刷新逐帧推进。开启减少动态效果后，图标直接切换到各个状态，不播放动画。</p>
      <p>画布、菜单图标、托盘图标这类只接受 SVG、不接受视图的地方，用 <code>Icon.SVG(options, hovered)</code> 取得静止状态或悬停结束状态的 <code>*core.SVG</code>（不含投影）。</p>
      <h2>文件大小</h2>
      <p>没有用到的图标不会进入可执行文件。一个基础图标和它带角标、斜杠的版本共用一块压缩数据，第一次显示其中任意一个时才解码。<code>all</code> 包按名称列出全部图标，适合图库和选择器；导入它会把所有图标都打包进可执行文件。</p>
      <h2>图库</h2>
      <p>图库示例展示全部图标，运行方式：</p>
      <Code lang="bash" code="go run github.com/kubai087/kubai-icons/packages/nsgo/examples/gallery@latest" />
      <p>可以选择分类、主色和柔和变体，悬停图标播放动效。</p>
      <h2>与网页版的差异</h2>
      <p>NSGo 的 SVG 渲染器不支持遮罩和滤镜，因此：</p>
      <ul>
        <li>图标里的遮罩（描边只保留外侧一半，以及角标周围的空隙）在生成软件包时转换成裁剪路径。逐像素对比，9,468 个用到遮罩的状态中有 9,464 个与网页版一致。有两个图标不同：<code>ufo</code> 的光束在末端直接截止，不再渐隐；<code>shuffle</code> 的两支箭头交叉处没有空隙。</li>
        <li>投影是图标视图上的滤镜，偏移、模糊和不透明度与网页版相同，取自整个图标的轮廓。</li>
        <li>图形顶边那道很淡的高光省略了。</li>
      </ul>
      <p>图标里的文字保留为文字，由系统的文字引擎绘制。</p>
      <h2>实现原理</h2>
      <p>Go 版图标由本仓库中的图标生成。生成器用本库自己的代码，沿动效在关键帧处绘制每个图标；关键帧的位置保证相邻两帧之间按直线插值时，与实际动效的误差不超过 0.04 个画布单位。运行时，软件包在关键帧之间插值，把每一帧交给界面框架的 SVG 渲染器绘制。</p>
      <h2>更新</h2>
      <p>新图标会随新版本发布。更新时，再次对模块运行带 <code>@latest</code> 的 <code>go get</code>。</p>
      <p>模块位于主仓库的 <a href={`${REPO}/tree/master/packages/nsgo`}>packages/nsgo</a>，每次发布时打标签。问题请在那里反馈。</p>
    </Prose>
  );
}
