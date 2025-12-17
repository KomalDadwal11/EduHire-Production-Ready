'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  GraduationCap,
  Users,
  Building,
  CheckCircle,
  Star,
  ArrowRight,
  Search,
  CreditCard,
  Handshake,
  BookOpen,
  Calculator,
  FlaskConical,
  Globe,
  Palette,
  Code,
  Music,
  TrendingUp,
  Shield,
  Clock,
  DollarSign,
} from 'lucide-react';

const categories = [
  { name: 'Mathematics', icon: Calculator, count: 1250 },
  { name: 'Science', icon: FlaskConical, count: 980 },
  { name: 'Languages', icon: Globe, count: 1540 },
  { name: 'Arts', icon: Palette, count: 650 },
  { name: 'Technology', icon: Code, count: 890 },
  { name: 'Music', icon: Music, count: 420 },
];

const featuredEducators = [
  {
    id: 'edu-001',
    name: 'Dr. Sarah Johnson',
    subject: 'Mathematics',
    rating: 4.8,
    reviews: 156,
    hourlyRate: 2500,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    badge: 'Top Rated',
  },
  {
    id: 'edu-002',
    name: 'Prof. Rajesh Kumar',
    subject: 'Physics',
    rating: 4.9,
    reviews: 234,
    hourlyRate: 3000,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rajesh',
    badge: 'Expert',
  },
  {
    id: 'edu-003',
    name: 'Ms. Sneha Reddy',
    subject: 'Computer Science',
    rating: 4.9,
    reviews: 189,
    hourlyRate: 3500,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sneha',
    badge: 'Pro',
  },
];

const stats = [
  { label: 'Verified Educators', value: '10,000+', icon: GraduationCap },
  { label: 'Schools & Institutes', value: '2,500+', icon: Building },
  { label: 'Successful Hires', value: '50,000+', icon: Users },
  { label: 'Subjects Covered', value: '100+', icon: BookOpen },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="absolute inset-0 gradient-hero" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 gradient-primary text-white border-0">
              🎓 Trusted by 2,500+ Institutions
            </Badge>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
              Hire Top{' '}
              <span className="text-gradient">Educators</span>
              <br />
              for Your Institution
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Connect with verified educators from all departments. Whether you need individual tutors or bulk hiring for your school, we&apos;ve got you covered.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/signup">
                <Button size="lg" className="gradient-primary btn-glow text-lg px-8 h-14">
                  <Users className="mr-2 h-5 w-5" />
                  Hire Educators
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="lg" variant="outline" className="text-lg px-8 h-14">
                  <GraduationCap className="mr-2 h-5 w-5" />
                  Join as Educator
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-3xl md:text-4xl font-bold text-gradient">{stat.value}</p>
                  <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4">Why Choose Us</Badge>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Everything You Need to{' '}
              <span className="text-gradient">Hire Smart</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              From individual tutors to bulk institutional hiring, our platform makes educator recruitment seamless and efficient.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: 'Verified Educators',
                description: 'All educators are verified with background checks and credential verification.',
              },
              {
                icon: TrendingUp,
                title: 'Quality Ratings',
                description: 'Transparent ratings and reviews from real employers and students.',
              },
              {
                icon: Clock,
                title: 'Quick Hiring',
                description: 'Find and hire educators within days, not weeks.',
              },
              {
                icon: DollarSign,
                title: 'Transparent Pricing',
                description: 'Clear fee structure with only 10% platform fee. Educators receive 90%.',
              },
              {
                icon: Users,
                title: 'Bulk Hiring',
                description: 'Request multiple educators at once for your institution.',
              },
              {
                icon: Handshake,
                title: 'Secure Payments',
                description: 'Protected payments with milestone-based releases.',
              },
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="card-hover border-0 shadow-lg bg-card/50 backdrop-blur">
                  <CardContent className="pt-6">
                    <div className="w-12 h-12 rounded-lg gradient-primary flex items-center justify-center mb-4">
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-20 md:py-32 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4">How It Works</Badge>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Hire in{' '}
              <span className="text-gradient">3 Simple Steps</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                step: 1,
                icon: Search,
                title: 'Search & Filter',
                description: 'Browse through our verified educators. Filter by subject, experience, location, and availability.',
              },
              {
                step: 2,
                icon: Handshake,
                title: 'Connect & Hire',
                description: 'Review profiles, check ratings, and hire the perfect educator for your needs.',
              },
              {
                step: 3,
                icon: CreditCard,
                title: 'Pay Securely',
                description: 'Make secure payments. Educators receive 90%, with a transparent 10% platform fee.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="relative">
                  <div className="text-center">
                    <div className="relative inline-block mb-6">
                      <div className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center animate-pulse-glow">
                        <Icon className="h-10 w-10 text-white" />
                      </div>
                      <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center font-bold text-sm">
                        {item.step}
                      </div>
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                    <p className="text-muted-foreground">{item.description}</p>
                  </div>
                  {item.step < 3 && (
                    <div className="hidden md:block absolute top-10 left-[60%] w-[80%]">
                      <ArrowRight className="h-6 w-6 text-primary/30" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4">Categories</Badge>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Explore{' '}
              <span className="text-gradient">Educator Categories</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Find educators across all subjects and departments
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <Card key={category.name} className="card-hover cursor-pointer group">
                  <CardContent className="pt-6 text-center">
                    <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3 group-hover:bg-primary/20 transition-colors">
                      <Icon className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="font-semibold mb-1">{category.name}</h3>
                    <p className="text-sm text-muted-foreground">{category.count}+ educators</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Educators */}
      <section className="py-20 md:py-32 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4">Top Educators</Badge>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Meet Our{' '}
              <span className="text-gradient">Featured Educators</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {featuredEducators.map((educator) => (
              <Card key={educator.id} className="card-hover overflow-hidden">
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center">
                    <div className="relative mb-4">
                      <Avatar className="h-24 w-24 border-4 border-primary/20">
                        <AvatarImage src={educator.avatar} alt={educator.name} />
                        <AvatarFallback>{educator.name[0]}</AvatarFallback>
                      </Avatar>
                      <Badge className="absolute -bottom-2 left-1/2 -translate-x-1/2 gradient-primary border-0">
                        {educator.badge}
                      </Badge>
                    </div>
                    <h3 className="text-lg font-semibold">{educator.name}</h3>
                    <p className="text-muted-foreground mb-3">{educator.subject}</p>
                    <div className="flex items-center gap-2 mb-4">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">{educator.rating}</span>
                      <span className="text-muted-foreground">({educator.reviews} reviews)</span>
                    </div>
                    <div className="w-full pt-4 border-t">
                      <p className="text-2xl font-bold text-gradient">₹{educator.hourlyRate}/hr</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/recruiter/search">
              <Button size="lg" className="gradient-primary btn-glow">
                View All Educators
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4">
          <Card className="overflow-hidden border-0 shadow-2xl">
            <CardContent className="p-0">
              <div className="grid lg:grid-cols-2">
                <div className="p-8 md:p-12 lg:p-16 gradient-primary text-white">
                  <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Find Your Perfect Educator?</h2>
                  <p className="text-white/80 text-lg mb-8">
                    Join thousands of institutions who have found their ideal educators through EduHirePro.
                  </p>
                  <ul className="space-y-3 mb-8">
                    {['Verified & Background-Checked', 'Transparent 10% Platform Fee', '24/7 Customer Support'].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href="/signup">
                    <Button size="lg" variant="secondary" className="text-primary font-semibold">
                      Get Started Free
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                </div>
                <div className="p-8 md:p-12 lg:p-16 bg-card flex items-center justify-center">
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center w-24 h-24 rounded-full gradient-accent mb-6 animate-float">
                      <GraduationCap className="h-12 w-12 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">Are You an Educator?</h3>
                    <p className="text-muted-foreground mb-6">
                      Join our platform and connect with schools, colleges, and students looking for your expertise.
                    </p>
                    <Link href="/signup">
                      <Button variant="outline" size="lg">
                        Join as Educator
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
