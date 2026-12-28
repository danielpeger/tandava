import { Link } from "react-router-dom";
import { productInitial, productName } from "@/lib/brand";
import { ProductMark } from "@/components/brand/ProductMark";

/** Minimal centered card for the small auth screens (reset, confirm). */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <ProductMark
              className="h-10 w-10"
              fallback={
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-xl font-bold text-primary-foreground">{productInitial()}</span>
              }
            />
            <span className="text-2xl font-semibold tracking-tight">{productName()}</span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="text-muted-foreground mt-2">{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
