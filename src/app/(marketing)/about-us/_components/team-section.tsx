'use client';
import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

const teamMembers = [
  { name: "Founder's Name", title: "Founder & CEO", pillar: "Strategy & Vision", image: "/avatars/founder.png" },
  { name: "Jane Doe", title: "Head of Product (ERP)", pillar: "Technology", image: "/avatars/01.png" },
  { name: "John Smith", title: "Lead Education Consultant", pillar: "Consulting", image: "/avatars/02.png" },
];

export function TeamSection() {
  return (
    <section className="py-16 md:py-24 bg-white dark:bg-black/20">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl font-bold tracking-tight">Meet the Architects</h2>
          <p className="mt-4 text-muted-foreground">A diverse team of specialists united by a single mission.</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-8">
          {teamMembers.map((member, index) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
              viewport={{ once: true }}
              className="text-center flex flex-col items-center"
            >
              <Avatar className="h-24 w-24 md:h-32 md:w-32 mb-4">
                <AvatarImage src={member.image} />
                <AvatarFallback>{member.name.split(" ").map(n => n[0]).join("")}</AvatarFallback>
              </Avatar>
              <h3 className="font-semibold">{member.name}</h3>
              <p className="text-sm text-muted-foreground">{member.title}</p>
              <Badge variant="secondary" className="mt-2">{member.pillar}</Badge>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}