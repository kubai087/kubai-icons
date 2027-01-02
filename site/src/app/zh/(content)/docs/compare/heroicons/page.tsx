import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { factsTable, needsTable } from "@/learn/compare";
import { Faq } from "@/learn/faq";
import { learnMeta, learnPage } from "@/learn/pages";
import { pascal } from "@/lib/icons";

const HREF = "/docs/compare/heroicons/";
export const metadata = learnMeta(HREF, "zh");

const FACTS = {
  style: "1.5px 描边的线性图标，以及实心图标",
  icons: "300 个以上",
  variants: "24px 线性、24px 实心、20px 实心和 16px 实心",
  color: "一种颜色，通过 currentColor 设置",
  motion: "不内置动效，图标是静态 SVG",
  size: "通过 SVG 上的 CSS 类设置，例如 size-6",
  packages: "React 和 Vue，也可以在官网复制 SVG 和 JSX",
  license: "MIT",
};

const NEEDS = {
  fill: "每个图标都有实心形式",
  small: "为 16 和 20 像素单独绘制",
  brands: "没有",
  font: "没有",
  frameworks: "没有软件包，可以复制 SVG",
  code: "每个图标是一小段 SVG，没有动效运行时",
  missing: "不接收贡献者提交的新图标",
};

// The Heroicons export, the Kubai icon, and the icon's page when the Kubai icon is a badged version.
const NAMES: [string, string, string?][] = [
  ["HomeIcon", "home"], ["MagnifyingGlassIcon", "search"], ["Cog6ToothIcon", "settings"], ["UserIcon", "user"], ["UsersIcon", "users"],
  ["UserPlusIcon", "user-plus", "user"], ["UserGroupIcon", "user-group"], ["EnvelopeIcon", "mail"], ["EnvelopeOpenIcon", "mail-open"], ["BellIcon", "bell"],
  ["BellSlashIcon", "bell-off", "bell"], ["CalendarIcon", "calendar"], ["ClockIcon", "clock"], ["TrashIcon", "trash"], ["FolderIcon", "folder"],
  ["FolderOpenIcon", "folder-open"], ["FolderPlusIcon", "folder-plus", "folder"], ["DocumentTextIcon", "file-text"], ["DocumentDuplicateIcon", "copy"], ["ArrowDownTrayIcon", "download"],
  ["HeartIcon", "heart"], ["StarIcon", "star"], ["BookmarkIcon", "bookmark"], ["LockClosedIcon", "lock"], ["LockOpenIcon", "lock-open"],
  ["KeyIcon", "key"], ["EyeIcon", "eye"], ["EyeSlashIcon", "eye-off", "eye"], ["CameraIcon", "camera"], ["PhotoIcon", "image"],
  ["PhoneIcon", "phone"], ["ChatBubbleLeftRightIcon", "messages"], ["PaperAirplaneIcon", "send"], ["ShareIcon", "share"], ["MapPinIcon", "map-pin"],
  ["GlobeAltIcon", "globe"], ["ShoppingCartIcon", "shopping-cart"], ["CreditCardIcon", "credit-card"], ["GiftIcon", "gift"], ["SunIcon", "sun"],
  ["MoonIcon", "moon"], ["CommandLineIcon", "terminal"], ["CircleStackIcon", "database"], ["Bars3Icon", "menu"], ["FunnelIcon", "filter"],
  ["CheckCircleIcon", "circle-check"], ["ExclamationTriangleIcon", "triangle-alert"], ["InformationCircleIcon", "info"], ["RocketLaunchIcon", "rocket"], ["LightBulbIcon", "lightbulb"],
];

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="Heroicons 是 Tailwind CSS 团队制作的一套精简图标，包含线性和实心两种形式。Kubai Icons 提供线性、双色和分层彩色图标，带有悬停动效。本页列出两者各自提供的内容，以及从 Heroicons 迁移到 Kubai Icons 的方法。">
        {page.zhTitle}
      </Title>
      <h2>概览</h2>
      {factsTable("Heroicons", FACTS, true)}
      <h2>按需求对照</h2>
      {needsTable("Heroicons", NEEDS, true)}
      <h2>从 Heroicons 迁移</h2>
      <p>安装对应框架的软件包，以 React 为例：</p>
      <Code lang="bash" code="npm install kubai-icons-react" />
      <p>Heroicons 的每种样式都有自己的导入路径，所有名称都以 <code>Icon</code> 结尾。Kubai Icons 在三种风格中同样会以 <code>Icon</code> 后缀导出每个图标——24 网格线性图标用 <code>kubai-icons-react/line</code>，16 网格实心图标用 <code>kubai-icons-react/duotone</code>，分层彩色图标用 <code>kubai-icons-react</code>——所以 <code>BellIcon</code> 这样的名称可以继续使用：</p>
      <Code lang="tsx" code={`// 迁移前
import { HomeIcon, BellIcon } from "@heroicons/react/24/outline";

<HomeIcon className="size-6 text-gray-500" />

// 迁移后（1.5 粗细的线性风格；去掉 "/line" 则为分层彩色）
import { HomeIcon, BellIcon } from "kubai-icons-react/line";

<HomeIcon size={24} strokeWidth={1.5} className="text-gray-500" />`} />
      <p>Heroicons 通过 CSS 类设置尺寸；Kubai 图标提供以像素为单位的 <code>size</code> prop（默认为 24），同时 <code>size-6</code> 等 CSS 尺寸类也同样有效。颜色的用法相同：两者都跟随 <code>currentColor</code>，文字颜色类可以直接改变图标颜色。24px 实心图标可用线性风格的 <code>variant=&quot;fill&quot;</code>，16px 实心图标可用 <code>kubai-icons-react/duotone</code>。详见<Link href="/zh/docs/guides/line/">线性风格</Link>和 <Link href="/zh/docs/react/">React 的 Props</Link>。</p>
      <h2>名称对照表</h2>
      <p>常用 Heroicons 图标对应的最接近的 Kubai 图标。两列都是 React 的导出名，Vue 软件包使用相同的名称。</p>
      <table>
        <thead><tr><th>Heroicons</th><th>kubai-icons-react</th></tr></thead>
        <tbody>
          {NAMES.map(([other, kubai, base]) => (
            <tr key={other}><td><code>{other}</code></td><td><Link href={`/zh/icons/${base ?? kubai}/`}><code>{pascal(kubai)}</code></Link></td></tr>
          ))}
        </tbody>
      </table>
      <p>其他图标可以在<Link href="/zh/icons/">图标库</Link>中按名称或含义搜索。</p>
      <Faq
        heading="常见问题"
        items={[
          { q: "可以在同一个项目里同时使用 Heroicons 和 Kubai Icons 吗？", a: "可以。两个软件包互不依赖，可以逐个页面替换。两种风格放在一起差别明显，建议不要在同一个工具栏里混用。" },
          { q: "有实心或线性样式吗？", a: "有。从 `kubai-icons-react/line` 导入可获得 24 网格的线性图标（设 `variant=\"fill\"` 即为实心图形），从 `kubai-icons-react/duotone` 导入可获得 16 网格的双色实心图标。" },
          { q: "Kubai 图标可以配合 Tailwind CSS 使用吗？", a: "可以。图标跟随 `currentColor`，`text-sky-600` 这样的类可以设置图标颜色，`className` 会透传给 SVG。" },
          { q: "一个图标会让打包体积增加多少？", a: "压缩并 gzip 后，第一个 Kubai 图标连同共享运行时约 4 KB，之后每个图标约 0.6 KB。未导入的图标会被移除。" },
        ]}
      />
    </Prose>
  );
}
