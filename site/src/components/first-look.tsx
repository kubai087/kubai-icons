import { flatFirstLook } from "@/lib/first-look";

/** Puts what this browser remembers over the icon page's controls before they are painted. It goes ahead of them in the page. */
export const FlatFirstLook = () => <script dangerouslySetInnerHTML={{ __html: flatFirstLook() }} />;
