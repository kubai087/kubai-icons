import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { factsTable, needsTable } from "@/learn/compare";
import { Faq } from "@/learn/faq";
import { learnMeta, learnPage } from "@/learn/pages";
import { pascal } from "@/lib/icons";

const HREF = "/docs/compare/phosphor/";
export const metadata = learnMeta(HREF, "en");

const FACTS = {
  style: "Flat icons in six weights",
  icons: "More than 1,500, each in every weight",
  variants: "Thin, light, regular, bold, fill and duotone",
  color: "One color; duotone adds a lighter fill of the same color",
  motion: "None built in; icons are static SVG",
  packages: "React, Vue, an icon font for the web, SVG files, and libraries for Flutter, SwiftUI and other platforms",
  license: "MIT",
};

const NEEDS = {
  fill: "The fill weight, for every icon",
  weight: "Four drawn weights, from thin to bold",
  brands: "Included, such as `GithubLogoIcon`",
  font: "Included, in `@phosphor-icons/web`",
  frameworks: "Through the icon font or SVG files",
  code: "One small SVG each, with no animation runtime",
  design: "Plugins for Figma, Sketch and Penpot",
};

// The Phosphor React export, the Kubai icon, and the icon's page when the Kubai icon is a badged version.
const NAMES: [string, string, string?][] = [
  ["HouseIcon", "home"], ["MagnifyingGlassIcon", "search"], ["GearIcon", "settings"], ["UserIcon", "user"], ["UsersIcon", "users"],
  ["UserPlusIcon", "user-plus", "user"], ["EnvelopeIcon", "mail"], ["EnvelopeOpenIcon", "mail-open"], ["BellIcon", "bell"], ["BellSlashIcon", "bell-off", "bell"],
  ["CalendarIcon", "calendar"], ["ClockIcon", "clock"], ["TrashIcon", "trash"], ["FolderIcon", "folder"], ["FolderOpenIcon", "folder-open"],
  ["FileTextIcon", "file-text"], ["DownloadSimpleIcon", "download"], ["HeartIcon", "heart"], ["StarIcon", "star"], ["BookmarkIcon", "bookmark"],
  ["LockIcon", "lock"], ["LockOpenIcon", "lock-open"], ["KeyIcon", "key"], ["EyeIcon", "eye"], ["EyeSlashIcon", "eye-off", "eye"],
  ["CameraIcon", "camera"], ["ImageIcon", "image"], ["MusicNotesIcon", "music"], ["PhoneIcon", "phone"], ["PaperPlaneTiltIcon", "send"],
  ["ShareNetworkIcon", "share"], ["MapPinIcon", "map-pin"], ["MapTrifoldIcon", "map"], ["GlobeIcon", "globe"], ["ShoppingCartIcon", "shopping-cart"],
  ["CreditCardIcon", "credit-card"], ["GiftIcon", "gift"], ["SunIcon", "sun"], ["MoonIcon", "moon"], ["CloudIcon", "cloud"],
  ["TerminalWindowIcon", "terminal"], ["DatabaseIcon", "database"], ["ListIcon", "menu"], ["FunnelIcon", "filter"], ["CheckCircleIcon", "circle-check"],
  ["WarningIcon", "triangle-alert"], ["InfoIcon", "info"], ["RocketIcon", "rocket"], ["StackIcon", "layers"], ["DotsThreeIcon", "more-horizontal"],
];

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="Phosphor is an icon family in which every icon comes in six weights. Kubai Icons has line, two-tone and layered color icons with hover motion. This page lists what each offers, and how to move a project from Phosphor to Kubai Icons.">
        {page.title}
      </Title>
      <h2>At a glance</h2>
      {factsTable("Phosphor", FACTS)}
      <h2>By need</h2>
      {needsTable("Phosphor", NEEDS)}
      <h2>Switching from Phosphor</h2>
      <p>Install the package for your framework. Here it is React:</p>
      <Code lang="bash" code="npm install kubai-icons-react" />
      <p>Both libraries export each icon with an <code>Icon</code> suffix, so only the import path and the names that differ change:</p>
      <Code lang="tsx" code={`// Before
import { HouseIcon, BellIcon } from "@phosphor-icons/react";

<HouseIcon size={24} weight="duotone" />

// After (line style; omit "/line" for layered color or use "/duotone" for solid two-tone)
import { HomeIcon, BellIcon } from "kubai-icons-react/line";

<HomeIcon size={24} variant="solid-tint" />`} />
      <p><code>size</code> and <code>color</code> work the same way. In the line style (<code>kubai-icons-react/line</code>), replace Phosphor&apos;s thin-to-bold <code>weight</code> with <code>strokeWidth</code> (any value above 0, default 2), <code>weight=&quot;fill&quot;</code> with <code>variant=&quot;fill&quot;</code>, and <code>weight=&quot;duotone&quot;</code> with <code>variant=&quot;solid-tint&quot;</code> or <code>&quot;line-duo&quot;</code>. Phosphor&apos;s <code>mirrored</code> has no Kubai prop; flip the icon with CSS if you need it. Defaults that Phosphor sets with <code>IconContext</code> are set in Kubai by inheritance: <code>color</code> and the variant follow the nearest parent that sets them. See the <Link href="/docs/guides/line/">line style</Link> and <Link href="/docs/customize/">Customization</Link>.</p>
      <h2>Name table</h2>
      <p>The closest Kubai icon for common Phosphor icons. Phosphor also exports the older names without the suffix, such as <code>House</code>, which are now deprecated.</p>
      <table>
        <thead><tr><th>@phosphor-icons/react</th><th>kubai-icons-react</th></tr></thead>
        <tbody>
          {NAMES.map(([other, kubai, base]) => (
            <tr key={other}><td><code>{other}</code></td><td><Link href={`/icons/${base ?? kubai}/`}><code>{`${pascal(kubai)}Icon`}</code></Link></td></tr>
          ))}
        </tbody>
      </table>
      <p>For anything else, search the <Link href="/icons/">icon library</Link> by name or meaning.</p>
      <Faq
        heading="Questions"
        items={[
          { q: "Can I use Phosphor and Kubai Icons in the same project?", a: "Yes. The packages are independent, so you can switch one screen at a time. The two styles look different side by side, so mixing them in one toolbar is best avoided." },
          { q: "Is there a thin or bold weight?", a: "Yes, in the line style (`kubai-icons-react/line`): set `strokeWidth` to any value above 0 (for example 1.5 for light, 2 for regular and 2.5 for bold), or use `variant=\"fill\"` for filled shapes." },
          { q: "How much does an icon add to the bundle?", a: "Minified and gzipped, the first Kubai icon adds about 4 KB including the shared runtime, and each further icon about 0.6 KB. Icons you do not import are removed." },
          { q: "Can I use Kubai Icons in commercial projects?", a: "Yes. Like Phosphor, Kubai Icons is MIT licensed, which allows commercial use as long as the license notice is kept." },
        ]}
      />
    </Prose>
  );
}
