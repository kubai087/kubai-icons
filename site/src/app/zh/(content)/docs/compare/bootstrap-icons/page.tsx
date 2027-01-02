import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { factsTable, needsTable } from "@/learn/compare";
import { Faq } from "@/learn/faq";
import { learnMeta, learnPage } from "@/learn/pages";
import { pascal } from "@/lib/icons";

const HREF = "/docs/compare/bootstrap-icons/";
export const metadata = learnMeta(HREF, "zh");

const FACTS = {
  style: "线性图标，其中约三分之一另有填充形式",
  grid: "16 网格，线条粗细固定",
  icons: "2,000 个以上，填充形式分别计数",
  variants: "部分图标另有 `-fill` 版本",
  color: "一种颜色，通过 currentColor 设置",
  motion: "不内置动效，图标是静态 SVG",
  packages: "图标字体加 CSS、SVG sprite 和 SVG 文件；各框架的封装由社区软件包提供",
  license: "MIT",
};

const NEEDS = {
  fill: "单独的图标，覆盖一部分",
  weight: "固定",
  small: "每个图标都在 16 网格上绘制",
  brands: "提供，例如 `github` 和 `slack`",
  font: "提供，通过 CSS 类使用",
  frameworks: "通过图标字体或 SVG 文件使用",
  code: "每个图标是一小段 SVG，或使用图标字体加样式表",
  design: "Figma 社区文件",
  missing: "图标通常只由维护者添加",
};

// The Bootstrap Icons name and the Kubai line icon.
const NAMES: [string, string][] = [
  ["house", "home"], ["search", "search"], ["gear", "settings"], ["person", "user"], ["people", "users"],
  ["envelope", "mail"], ["bell", "bell"], ["calendar", "calendar"], ["clock", "clock"], ["trash", "trash"],
  ["folder", "folder"], ["folder2-open", "folder-open"], ["file-text", "file-text"], ["download", "download"], ["upload", "upload"],
  ["heart", "heart"], ["star", "star"], ["bookmark", "bookmark"], ["lock", "lock"], ["unlock", "lock-open"],
  ["key", "key"], ["eye", "eye"], ["eye-slash", "eye-off"], ["camera", "camera"], ["image", "image"],
  ["telephone", "phone"], ["chat", "message-circle"], ["send", "send"], ["share", "share"], ["geo-alt", "map-pin"],
  ["globe", "globe"], ["cart", "shopping-cart"], ["credit-card", "credit-card"], ["gift", "gift"], ["sun", "sun"],
  ["moon", "moon"], ["cloud", "cloud"], ["terminal", "terminal"], ["database", "database"], ["list", "menu"],
  ["funnel", "filter"], ["link", "link"], ["pencil", "pencil"], ["copy", "copy"], ["box-arrow-right", "log-out"],
  ["check-circle", "circle-check"], ["info-circle", "info"], ["rocket", "rocket"], ["three-dots", "more-horizontal"], ["exclamation-triangle", "triangle-alert"],
];

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="Bootstrap Icons 是 Bootstrap 项目的图标库，在 16 网格上绘制，可以作为图标字体、sprite 或 SVG 文件使用，不使用 Bootstrap 的项目也可以用。Kubai Icons 提供线性、双色和分层彩色图标，带有悬停动效。本页列出两者各自提供的内容，以及从 Bootstrap Icons 迁移到 Kubai Icons 的方法。">
        {page.zhTitle}
      </Title>
      <h2>概览</h2>
      {factsTable("Bootstrap Icons", FACTS, true)}
      <h2>按需求对照</h2>
      {needsTable("Bootstrap Icons", NEEDS, true)}
      <h2>从 Bootstrap Icons 迁移</h2>
      <p>安装对应框架的软件包，以 React 为例：</p>
      <Code lang="bash" code="npm install kubai-icons-react" />
      <p>Bootstrap Icons 大多以字体方式使用，所以迁移时要把每个 <code>&lt;i&gt;</code> 换成组件。从 <code>line</code> 路径导入，<code>-fill</code> 图标对应同一个图标加上变体：</p>
      <Code lang="tsx" code={`// 迁移前
<i className="bi bi-house" style={{ fontSize: 24 }} />
<i className="bi bi-heart-fill text-danger" style={{ fontSize: 20 }} />

// 迁移后
import { Home, Heart } from "kubai-icons-react/line";

<Home size={24} />
<Heart size={20} variant="fill" className="text-danger" />`} />
      <table>
        <thead><tr><th>Bootstrap Icons</th><th>kubai-icons-react/line</th></tr></thead>
        <tbody>
          <tr><td><code>font-size</code></td><td><code>size</code>，单位为像素，默认 24</td></tr>
          <tr><td>CSS <code>color</code></td><td><code>color</code>，默认 <code>currentColor</code>，所以文字颜色依然生效</td></tr>
          <tr><td><code>bi-…-fill</code></td><td>同一个图标加 <code>variant=&quot;fill&quot;</code></td></tr>
          <tr><td><code>aria-label</code></td><td><code>title</code>；不设置时图标对屏幕阅读器隐藏</td></tr>
        </tbody>
      </table>
      <p>在纯 HTML 中用 Web Component 替换 <code>&lt;i&gt;</code>：<code>&lt;kubai-icon name=&quot;home&quot; icon-style=&quot;line&quot;&gt;</code>，详见<Link href="/zh/docs/guides/no-build/">无需构建工具</Link>。在 16 像素下，可以把线性图标和<Link href="/zh/docs/guides/duotone/">双色风格</Link>比较，后者与 Bootstrap Icons 一样在 16 网格上绘制。</p>
      <h2>没有直接对应的部分</h2>
      <ul>
        <li><strong>品牌图标。</strong>这部分继续使用 Bootstrap Icons 的图标，或使用各品牌官方提供的 SVG。</li>
        <li><strong>文字排版和几何形状。</strong>部分用于编辑器、文件类型和基本形状的图标没有对应。</li>
        <li><strong>线性风格里没有的物件。</strong>先在<Link href="/zh/icons/?style=line">线性图标</Link>中搜索；没有的话，可以使用同名的分层或双色图标，或用 <Link href="/zh/skill/">kubai-line Skill</Link> 绘制。</li>
      </ul>
      <h2>名称对照表</h2>
      <p>常用 Bootstrap Icons 图标对应的最接近的 Kubai 线性图标。<code>-fill</code> 形式对应同一个图标加 <code>variant=&quot;fill&quot;</code>。</p>
      <table>
        <thead><tr><th>Bootstrap Icons</th><th>kubai-icons-react/line</th></tr></thead>
        <tbody>
          {NAMES.map(([other, kubai]) => (
            <tr key={other}><td><code>{`bi-${other}`}</code></td><td><Link href={`/zh/icons/?style=line&icon=${kubai}`}><code>{pascal(kubai)}</code></Link></td></tr>
          ))}
        </tbody>
      </table>
      <p>其他图标可以在<Link href="/zh/icons/?style=line">图标库</Link>中按名称或含义搜索。</p>
      <Faq
        heading="常见问题"
        items={[
          { q: "可以在同一个项目里同时使用 Bootstrap Icons 和 Kubai Icons 吗？", a: "可以。两个软件包互不依赖，可以逐个页面替换。两种风格放在一起差别明显，建议不要在同一个工具栏里混用。" },
          { q: "一个图标会让打包体积增加多少？", a: "压缩并 gzip 后，第一个 Kubai 图标连同共享运行时约 4 KB，之后每个图标约 0.6 KB。未导入的图标会被移除。" },
          { q: "Kubai 图标需要 Bootstrap 吗？", a: "不需要，可以配合任何 CSS 使用。在 Bootstrap 项目中，`text-danger` 这样的文字颜色类可以设置图标颜色，因为图标跟随 `currentColor`。" },
          { q: "可以在商业项目中使用 Kubai Icons 吗？", a: "可以。和 Bootstrap Icons 一样，Kubai Icons 使用 MIT 许可证，允许商业使用，只需保留许可证声明。" },
        ]}
      />
    </Prose>
  );
}
