import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function PlaceholderPage({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="max-w-lg w-full p-10 text-center bg-surface border-border shadow-sm">
        <div className="mx-auto mb-6 h-16 w-16 rounded-2xl bg-gradient-to-br from-accent/20 to-primary/10 flex items-center justify-center">
          <Icon className="h-8 w-8 text-accent" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-3">{title}</h2>
        <p className="text-sm text-muted-foreground leading-relaxed mb-5">
          {description}
        </p>
        <Badge
          className="bg-gold/15 text-gold border border-gold/30 hover:bg-gold/20"
          style={{ color: "var(--gold)" }}
        >
          قيد التطوير
        </Badge>
      </Card>
    </div>
  );
}
