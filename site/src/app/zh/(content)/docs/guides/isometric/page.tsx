import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { SITE_URL } from "@/lib/site";
import { Faq } from "@/learn/faq";
import { IsoSample } from "@/learn/iso-sample";
import { learnMeta, learnPage } from "@/learn/pages";

const HREF = "/docs/guides/isometric/";
export const metadata = learnMeta(HREF, "zh");

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="用 2.5D 视角绘制的日常物体，适用于功能介绍、空状态和演示文稿。每个图标都有五种风格，可以任意换色，鼠标悬停时播放动效。">
        {page.zhTitle}
      </Title>
      <IsoSample />
      <p>在图标库中选择 <Link href="/zh/icons/isometric/">2.5D</Link>，可以搜索图标，并统一切换所有图标的风格、颜色和尺寸。</p>
      <h2>选择风格</h2>
      <table className="stack-phone">
        <thead><tr><th>风格</th><th>外观</th><th>适用场景</th><th>可调项</th></tr></thead>
        <tbody>
          <tr><td>线稿</td><td>浅灰底上的细线，加一处淡淡的点缀色</td><td>文档和内容密集的页面</td><td>纯度、内描边、外描边</td></tr>
          <tr><td>点缀</td><td>冷灰色加一个主色，地面有投影</td><td>后台、硬件和工业类产品</td><td>纯度、内描边、高光、投影</td></tr>
          <tr><td>柔光</td><td>棚拍光影，投影柔和，少量亚克力</td><td>产品页和功能介绍</td><td>纯度、内描边、高光</td></tr>
          <tr><td>棱面</td><td>直角、硬边</td><td>技术和数据类产品</td><td>纯度、内描边</td></tr>
          <tr><td>贴纸</td><td>深色描边，内部只有一道渐变</td><td>需要醒目的位置</td><td>纯度、内描边、外描边</td></tr>
        </tbody>
      </table>
      <p>每种风格都可以任意换色。使用时，在图标上方选择风格，在图片地址中写上风格的英文名，或在请 Skill 画图标时说明风格。</p>
      <p>图标上方的高级设置可以调整颜色的纯度和描边的粗细。每种风格的颜色和设置分别保存，修改其中一种不影响其他风格。</p>
      <p>设置左侧的<strong>应用风格</strong>提供带有当前设置的代码：一种是放进网页的图片，一种是让 Skill 导出图标的提示词。</p>
      <p>一个产品中建议只用一种风格。图标按 64–200 像素设计；小于 48 像素时，改用<Link href="/zh/docs/guides/duotone/">双色</Link>或<Link href="/zh/docs/guides/line/">线性</Link>图标。</p>
      <h2>获取图标</h2>
      <p>点击图标打开详情，设置风格、颜色、描边粗细和尺寸。不需要安装软件包。详情中提供：</p>
      <ul>
        <li><strong>复制 SVG</strong>：静态矢量文件，可粘贴到代码或设计工具中。</li>
        <li><strong>复制带动效的 SVG</strong>：同一个文件，内含悬停动效。</li>
        <li><strong>复制图片地址</strong>：返回 SVG 图片的链接。</li>
        <li>下载 SVG 和 PNG，PNG 另有两倍和三倍尺寸。</li>
      </ul>
      <p>点缀风格带地面投影，可在高级设置中用“投影”开关关闭，复制和下载的文件也会去掉投影。</p>
      <h2>带动效的 SVG</h2>
      <p>动效是写在 SVG 内部的 CSS，不需要脚本，在任何框架中都能运行。需要把代码直接放进页面；放在 <code>{"<img>"}</code> 中时图标是静止的。</p>
      <p>鼠标悬停在图标上，或悬停在包含它的链接、按钮上时，播放动效。如需由卡片触发，给卡片加上 <code>data-hover</code>：</p>
      <Code lang="html" code={`<div class="card" data-hover>
  <svg>…</svg>
  <h3>云存储</h3>
</div>`} />
      <p>在 React 中，把代码存为文件并以文本方式引入，内部的样式才能原样保留：</p>
      <Code lang="tsx" code={`import cloud from "./cloud.svg?raw"; // Vite

<div data-hover dangerouslySetInnerHTML={{ __html: cloud }} />`} />
      <p>系统开启“减弱动态效果”时，图标保持静止。</p>
      <h2>图片地址</h2>
      <p>每个图标的每种风格都有一个地址，适用于没有构建步骤的页面、演示文稿，以及通过链接插入图片的 Agent：</p>
      <Code lang="text" code={`${SITE_URL}/api/isometric/soft/cloud.svg?color=7C4DFF&size=256`} />
      <ul>
        <li>风格：<code>draft</code>（线稿）、<code>accent</code>（点缀）、<code>soft</code>（柔光）、<code>facet</code>（棱面）或 <code>sticker</code>（贴纸）。</li>
        <li><code>color</code>：主色，六位十六进制色值。不填时使用该风格的默认色。</li>
        <li><code>saturation</code>：颜色的纯度，单位为百分比，范围 0–150，默认 100。</li>
        <li><code>size</code>：宽高，单位为像素，范围 16–1024，默认 128。线条粗细随尺寸变化，请按实际显示的尺寸填写。</li>
        <li><code>inner</code>：图标内部线条的粗细，单位为百分比，范围 25–200，默认 100。</li>
        <li><code>edge</code>：边缘高光的宽度，取值相同，仅对点缀和柔光有效。</li>
        <li><code>outer</code>：外轮廓的粗细，取值相同，仅对线稿和贴纸有效。</li>
        <li><code>dark=1</code>：用于深色页面，仅对柔光有效。</li>
        <li><code>shadow=0</code>：去掉地面投影，仅对点缀有效。</li>
      </ul>
      <p>全部图标名见 <a href={`${SITE_URL}/data/isometric.json`}>isometric.json</a>。</p>
      <p>访问量较大的网站，请把文件保存下来，由自己的服务器提供。</p>
      <h2>App 和其他工具</h2>
      <table className="stack-phone">
        <thead><tr><th>使用位置</th><th>建议格式</th></tr></thead>
        <tbody>
          <tr><td>React、Vue、Svelte 和普通 HTML</td><td>把带动效的 SVG 放进页面，或把静态 SVG 当作图片使用</td></tr>
          <tr><td>iOS、macOS、Android 和 Flutter</td><td>一倍、两倍和三倍尺寸的 PNG。这些平台读取 SVG 时，可能会忽略图标用到的模糊和蒙版。</td></tr>
          <tr><td>Figma 和 Sketch</td><td>复制 SVG 后粘贴</td></tr>
          <tr><td>PowerPoint、Keynote 和邮件</td><td>PNG</td></tr>
        </tbody>
      </table>
      <h2>画自己的图标</h2>
      <p>这些图标由供编程 Agent 使用的 <Link href="/zh/skill/isometric/">Kubai Icons Isometric Skill</Link> 绘制。说出一个物体，它会画出五种风格的图标，并带有动效。</p>
      <h2>许可证</h2>
      <p>2.5D 图标可免费用于任何产品，包括商业产品，不需要署名。它们不适用 MIT 许可证：不能作为图标集、图标包或图标库发布。详见<Link href="/zh/license/">许可证页面</Link>。</p>
      <Faq
        heading="常见问题"
        items={[
          { q: "有 npm 软件包吗？", a: "没有。复制需要的图标，或使用图片地址即可。软件包中的分层、双色和线性图标是另外的图标。" },
          { q: "能用在出售的模板或产品中吗？", a: "可以，作为其中的一部分使用。不能做的是把图标本身作为图标集、图标库或图标工具提供。" },
          { q: "可以修改图标吗？", a: "可以。直接编辑 SVG，或用 Skill 修改造型，各种风格会一起更新。" },
        ]}
      />
    </Prose>
  );
}
