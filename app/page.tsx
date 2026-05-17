'use client';

import Link from 'next/link';
import { Flame, Shield, MapPin, Clock, Droplets, BarChart3, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/lib/i18n/language-context';

export default function HomePage() {
  const { t } = useLanguage();

  const features = [
    {
      icon: Clock,
      title: t.landing.features.realtime,
      description: t.landing.features.realtimeDesc,
      color: 'text-primary',
      shadowClass: 'card-shadow-fire',
    },
    {
      icon: MapPin,
      title: t.landing.features.routing,
      description: t.landing.features.routingDesc,
      color: 'text-secondary',
      shadowClass: 'card-shadow-blue',
    },
    {
      icon: Droplets,
      title: t.landing.features.hydrants,
      description: t.landing.features.hydrantsDesc,
      color: 'text-accent',
      shadowClass: 'card-shadow-orange',
    },
    {
      icon: BarChart3,
      title: t.landing.features.analytics,
      description: t.landing.features.analyticsDesc,
      color: 'text-[oklch(0.6_0.2_145)]',
      shadowClass: 'card-shadow-success',
    },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-16 sm:py-24">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 25px 25px, currentColor 2px, transparent 0)`,
            backgroundSize: '50px 50px',
          }} />
        </div>

        <div className="container relative mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            {/* Fire Icon */}
            <div className="mb-6 inline-flex items-center justify-center rounded-full bg-primary/10 p-4">
              <Flame className="h-12 w-12 text-primary" />
            </div>

            <h1 className="mb-4 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {t.landing.title}
            </h1>
            
            <p className="mb-2 text-lg font-semibold text-primary sm:text-xl">
              {t.landing.subtitle}
            </p>
            
            <p className="mb-8 text-pretty text-lg text-muted-foreground sm:text-xl">
              {t.landing.description}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/citizen">
                <Button size="lg" className="w-full gap-2 rounded-2xl px-8 sm:w-auto card-shadow-fire">
                  <Flame className="h-5 w-5" />
                  {t.landing.citizenButton}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/zimamoto">
                <Button 
                  size="lg" 
                  variant="secondary" 
                  className="w-full gap-2 rounded-2xl px-8 sm:w-auto card-shadow-blue"
                >
                  <Shield className="h-5 w-5" />
                  {t.landing.commandButton}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <Card 
                key={index} 
                className={`rounded-3xl border-0 bg-card transition-all duration-300 hover:-translate-y-1 ${feature.shadowClass}`}
              >
                <CardHeader className="pb-2">
                  <div className={`mb-2 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-muted ${feature.color}`}>
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Stats Section */}
      <section className="border-t bg-muted/30 py-16">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 text-center sm:grid-cols-3">
            <div>
              <p className="text-4xl font-bold text-primary">4</p>
              <p className="text-sm text-muted-foreground">Fire Stations</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-secondary">50+</p>
              <p className="text-sm text-muted-foreground">Fire Hydrants</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-accent">24/7</p>
              <p className="text-sm text-muted-foreground">Emergency Response</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            Fire Emergency Reporting and Management System - Dar es Salaam
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Web GIS-Based System for Dissertation Research
          </p>
        </div>
      </footer>
    </div>
  );
}
