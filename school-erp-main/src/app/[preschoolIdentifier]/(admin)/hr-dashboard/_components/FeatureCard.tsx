import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FeatureCardProps {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
  badgeText?: string;
  colorClass?: string;
}

export function FeatureCard({ title, description, href, badgeText, colorClass, icon }: FeatureCardProps) {
  return (
    <Link href={href} className="block group">
      <Card className="p-4 transition-all duration-300 hover:shadow-md hover:border-primary/50 flex items-center gap-4">
        
        <div className={cn(
          "p-3 rounded-lg text-muted-foreground flex-shrink-0",
          colorClass || "bg-muted"
        )}>
          {icon}
        </div>

        <div className="flex-grow">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-base">{title}</h3>
            {badgeText && (
              <div className="text-xs font-bold text-primary py-1 px-2.5 rounded-full bg-primary/10 ml-2 flex-shrink-0">
                {badgeText}
              </div>
            )}
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
        </div>

        <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary flex-shrink-0" />

      </Card>
    </Link>
  );
}