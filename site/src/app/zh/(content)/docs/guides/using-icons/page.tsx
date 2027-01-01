import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { Faq } from "@/learn/faq";
import { learnMeta, learnPage } from "@/learn/pages";
import { StateDemo } from "@/learn/state-demo";

const HREF = "/docs/guides/using-icons/";
export const metadata = learnMeta(HREF, "zh");

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="图标适合帮助用户快速定位熟悉的功能，不适合单独解释新的概念。本文说明图标与文字的搭配原则、选中状态与开关状态的表示方法，以及发布前的检查项。">
        {page.zhTitle}
      </Title>
      <h2>图标与文字的搭配</h2>
      <p>设计时应先确定文字。图标有助于提高识别速度时，再添加图标；图标的含义无需文字说明时，方可省略文字。</p>
      <table>
        <thead><tr><th>形式</th><th>适用场景</th><th>示例</th></tr></thead>
        <tbody>
          <tr><td>图标与文字</td><td>默认形式，适用于导航、主要操作以及用户首次接触的内容。</td><td>侧边栏、标签栏、空状态、设置项</td></tr>
          <tr><td>仅图标</td><td>含义已被广泛认知，位置固定，且空间有限。</td><td>搜索、关闭、菜单、播放、高频使用的工具栏</td></tr>
          <tr><td>仅文字</td><td>概念没有通用图形，或列表中的每一项都需要单独配置图标。</td><td>权限、账单条款、较长的菜单、表单中的保存与取消</td></tr>
        </tbody>
      </table>
      <p>如需判断能否省略文字，可邀请未接触过该界面的用户说明图标对应的操作。如果用户的理解不一致，则应保留文字。</p>
      <h2>单独使用图标</h2>
      <ul>
        <li>使用 <code>aria-label</code> 为控件设置可访问名称，并通过工具提示组件，在悬停和键盘聚焦时显示相同的文字。</li>
        <li>在触屏设备上，控件的可点按区域不应小于 44×44 像素，图标本身可以保持 20 或 24 像素。</li>
        <li>触屏设备不支持悬停，因此不应依赖工具提示说明图标的含义。</li>
      </ul>
      <Code lang="tsx" code={`import { Search } from "kubai-icons-react/line";

<button aria-label="搜索" data-kubai-trigger>
  <Search size={20} trigger="parent" />
</button>`} />
      <h2>保持含义一致</h2>
      <ul>
        <li>在同一产品中，一个图标只对应一种含义。例如，星形已用于表示收藏时，不应再用于表示评分或 AI 功能。</li>
        <li>优先采用通用图形，例如以放大镜表示搜索、以齿轮表示设置、以垃圾桶表示删除。为常见概念更换图形会增加用户的学习成本。</li>
        <li>同一界面只使用一种图标风格。三种风格的区别见<Link href="/zh/docs/guides/styles/">选择图标风格</Link>。</li>
        <li>并列的图标应保持一致的视觉重量，即尺寸和线宽相同。除表示状态外，不混用线性与面性变体。</li>
      </ul>
      <h2>线性与面性</h2>
      <p>在线性风格中，面性变体适合表示选中状态。默认使用 <code>outline</code>，仅对当前标签页、已收藏内容等选中项使用 <code>fill</code>。如果所有图标均为面性，选中项将难以区分。</p>
      <Code lang="tsx" code={`import { Home } from "kubai-icons-react/line";

<a href="/" aria-current={current ? "page" : undefined}>
  <Home variant={current ? "fill" : "outline"} />
  首页
</a>`} />
      <h2 id="states">具有两种状态的图标</h2>
      <p>部分控件需要在两个图标之间切换，例如心形由线性变为面性、麦克风添加斜线、播放变为暂停。线性风格将每一组图标封装为一个组件，并为状态变化提供过渡动效。点击以下图标可查看效果：</p>
      <StateDemo rows={[
        { kind: "标记", icons: [{ icon: "heart", name: "喜欢" }, { icon: "bookmark", name: "收藏" }] },
        { kind: "导航选中", icons: [{ icon: "home", name: "首页" }, { icon: "settings", name: "设置" }] },
        { kind: "开关", icons: [{ icon: "mic", name: "麦克风" }, { icon: "bell", name: "通知" }] },
        { kind: "开合", icons: [{ icon: "lock", name: "锁定" }, { icon: "folder", name: "显示文件" }] },
        { kind: "互换", icons: [{ icon: "play", name: "播放", on: "暂停" }, { icon: "menu", name: "打开菜单", on: "关闭菜单" }, { icon: "orientation", name: "旋转至横屏", on: "旋转至竖屏" }] },
        { kind: "添加", icons: [{ icon: "user", name: "关注", on: "已关注" }, { icon: "cart", name: "加入购物车", on: "已加入购物车" }] },
        { kind: "完成反馈", icons: [{ icon: "copy", name: "复制", on: "已复制" }, { icon: "download", name: "下载", on: "已下载" }] },
      ]} />
      <p>全部图标见<Link href="/zh/icons/?style=line&category=states">图标列表中的“状态切换”</Link>。</p>
      <table>
        <thead><tr><th>类别</th><th>含义</th><th>图标表示的内容</th></tr></thead>
        <tbody>
          <tr><td>标记</td><td>用户对内容所做的标记，可以取消。</td><td>未标记时为线性，标记后为面性</td></tr>
          <tr><td>导航选中</td><td>导航栏或标签栏中当前所在的入口。</td><td>未选中时为线性，选中后为面性</td></tr>
          <tr><td>开关</td><td>功能的开启或关闭。</td><td>当前状态，关闭时带斜线或显示为空框</td></tr>
          <tr><td>开合</td><td>物体的打开或闭合。</td><td>当前状态</td></tr>
          <tr><td>互换</td><td>两个相反的操作交替执行，或在两种视图、两个方向之间切换。</td><td>下一次点击将执行的操作，或当前的视图和方向</td></tr>
          <tr><td>添加</td><td>将对象加入列表、购物车或关注。</td><td>添加前为加号，添加后为对勾</td></tr>
          <tr><td>完成反馈</td><td>复制、下载等一次性操作已完成。</td><td>完成后短暂显示对勾，随后自动恢复</td></tr>
        </tbody>
      </table>
      <p>状态由按钮保存，图标通过 <code>active</code> 显示该状态：</p>
      <Code lang="tsx" code={`import { useState } from "react";
import { MicToggle } from "kubai-icons-react/line/toggles";

export function MicButton() {
  const [on, setOn] = useState(true);
  return (
    <button aria-label="麦克风" aria-pressed={on} onClick={() => setOn(!on)}>
      <MicToggle active={on} trigger="parent" />
    </button>
  );
}`} />
      <p>每次点击只应更改一次状态。<code>onActiveChange</code> 同样会在点击时触发，如果在按钮的 <code>onClick</code> 和 <code>onActiveChange</code> 中都更改状态，两次更改会相互抵消，图标将没有变化，因此只应选用其中一种。</p>
      <p>完成反馈类图标无需保存状态。图标在点击按钮后显示对勾，约 1.6 秒后自动恢复：</p>
      <Code lang="tsx" code={`<button aria-label="复制" onClick={copyLink}>
  <CopyToggle trigger="parent" />
</button>`} />
      <p>Vue、Svelte 和 Solid 在 <code>line/toggles</code> 路径下提供同名组件，写法相同：Vue 使用 <code>:active</code>，Svelte 使用 <code>{"active={on}"}</code>，Solid 使用 <code>{"active={on()}"}</code>。在原生 JavaScript 中，将 <code>kubai-icons/line/toggles</code> 导出的图标传入 <code>createIcon</code>，图标在点击后自行切换，并通过 <code>onActiveChange</code> 选项通知页面；如需由程序更改状态，可调用 <code>{"icon.kubai.state({ active: true })"}</code>。在<Link href="/zh/icons/?style=line&category=states">图标列表</Link>中点击图标所在的格子，可在弹窗中查看并复制该图标在各平台的完整代码。</p>
      <p>各原生平台的软件包提供相同的图标和动效，并沿用各自已有的状态参数：</p>
      <table>
        <thead><tr><th>软件包</th><th>写法</th></tr></thead>
        <tbody>
          <tr><td><Link href="/zh/docs/react-native/">React Native</Link></td><td><code>{"<MicToggle active={on} />"}</code></td></tr>
          <tr><td><Link href="/zh/docs/swift/">SwiftUI</Link></td><td><code>{"KubaiLineIcon(.micToggle, isOn: on)"}</code></td></tr>
          <tr><td><Link href="/zh/docs/flutter/">Flutter</Link></td><td><code>{"KubaiLineIcon(KubaiLineToggles.mic, selected: on)"}</code></td></tr>
          <tr><td><Link href="/zh/docs/rust/">Rust</Link></td><td><code>{"player.select(look, on, now)"}</code></td></tr>
          <tr><td><Link href="/zh/docs/nsh/">NSH</Link></td><td><code>{"<LineIcon icon={MicToggle} active={on()} />"}</code></td></tr>
          <tr><td><Link href="/zh/docs/mygo/">MyGo</Link></td><td><code>{"line.MicToggle().View(c, line.Options{Active: on})"}</code></td></tr>
          <tr><td><Link href="/zh/docs/nsgo/">NSGo</Link></td><td><code>{"line.MicToggle().View(line.Options{Active: isOn})"}</code></td></tr>
        </tbody>
      </table>
      <p>在 React Native 和 Flutter 中，完成反馈类图标与网页端一样自动恢复。在其他软件包中，应在约 1.6 秒后将状态恢复为关闭。</p>
      <p>导航类图标（例如 <code>HomeTabToggle</code>）应根据当前页面设置 <code>active</code>，再次点击已选中的入口时保持选中。</p>
      <p>设备方向类图标（<code>OrientationToggle</code>、<code>PhoneOrientationToggle</code> 和 <code>TabletOrientationToggle</code>）在点击后旋转至新的方向并保持，直至再次切换。</p>
      <p>按钮的状态应当只被屏幕阅读器朗读一次。标记、开关和开合类按钮保持名称不变，并设置 <code>aria-pressed</code>；互换、添加和完成反馈类按钮的名称随图标更新，例如由“播放”更新为“暂停”，且不设置 <code>aria-pressed</code>。导航入口使用 <code>aria-current</code> 表示当前位置。</p>
      <p>部分 UI 框架会在按下按钮时将其整体缩小，图标也会随之缩小，并与自身的切换动效叠加。使用具有两种状态的图标时，应关闭该按钮的缩放效果，改用背景颜色表示按下。</p>
      <p>大多数图标不需要第二种状态。放大与缩小是两个需要同时提供的操作，应使用两个按钮；带斜线的图片图标表示图片不可用，不属于可切换的状态。</p>
      <h2>尺寸与线宽</h2>
      <ul>
        <li>图标与文字并排时，图标尺寸应接近文字的行高：小号文字使用 16 像素，正文使用 20 像素，标题和导航使用 24 像素。</li>
        <li>线宽应与文字字重对应：细体使用 1.5，常规字重使用 2，粗体使用 2.5。</li>
        <li>以实际使用的最小尺寸检查图标。如果图标在 16 像素下难以辨认，应选用结构更简单的图标。</li>
      </ul>
      <h2>动效</h2>
      <p>动效应由整个控件触发，而非仅由图标触发，具体方法见<Link href="/zh/docs/guides/button-hover/">由按钮触发动效</Link>。在较长的列表、表格以及正文附近，图标应保持静止。图标的含义不应依赖动效传达。</p>
      <h2 id="rtl">从右到左的页面</h2>
      <p>在阿拉伯语、希伯来语等从右到左书写的语言中，指向阅读方向的图标需要镜像，例如返回、下一步、回复、发送、缩进和侧边栏。引入以下样式表后，这些图标会在从右到左的区域内自动镜像：</p>
      <Code lang="ts" code={`import "kubai-icons-react/rtl.css"; // 或 kubai-icons、kubai-icons-vue、kubai-icons-svelte、kubai-icons-solid`} />
      <p>样式表根据页面或图标上级元素的 <code>dir=&quot;rtl&quot;</code> 判断方向。媒体控制、对勾、时钟、字母和数字类图标保持原有方向。如需禁止某个图标镜像，可添加类名 <code>kubai-keep</code>；如需镜像其他图标，可添加类名 <code>kubai-mirror</code>。</p>
      <h2>发布前检查</h2>
      <ul>
        <li>所有未配文字的图标均已设置可访问名称。</li>
        <li>图标与含义一一对应，不存在一个图标表示多种含义或一种含义使用多个图标的情况。</li>
        <li>状态变化同时体现在形状上，不仅依靠颜色区分。</li>
        <li>图标在所使用的最小尺寸以及浅色、深色背景下均清晰可辨。</li>
      </ul>
      <Faq
        heading="常见问题"
        items={[
          { q: "菜单中的每一项都需要配置图标吗？", a: "不需要。建议仅为使用频率最高的几项配置图标，或全部不配置。如果每一项都带有图标，图标将无法起到提高浏览效率的作用。" },
          { q: "图标应表示当前状态，还是下一步操作？", a: "对于功能的开启与关闭，图标应表示当前状态。对于播放与暂停等相反的操作，图标应表示点击后执行的操作，按钮名称也应与之一致。" },
          { q: "具有两种状态的图标是否会增加打包体积？", a: "仅在使用时增加。这类图标有独立的入口，普通图标不会加载状态切换的代码。" },
          { q: "哪些软件包提供具有两种状态的图标？", a: "所有带动效的软件包均提供，包括 JavaScript、React、Vue、Svelte、Solid、React Native、SwiftUI、Flutter、Rust、NSH、MyGo 和 NSGo，且仅限线性风格。" },
        ]}
      />
    </Prose>
  );
}
