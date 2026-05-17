'use client';

import { Flame, MapPin, Navigation, BarChart3, Shield, Droplets, AlertTriangle, Clock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/lib/i18n/language-context';

export default function ServicesPage() {
  const { t, language } = useLanguage();

  const services = [
    {
      icon: Flame,
      title: language === 'sw' ? 'Kuripoti Moto kwa Wakati Halisi' : 'Real-time Fire Reporting',
      description: language === 'sw'
        ? 'Wananchi wanaweza kuripoti matukio ya moto mara moja kupitia simu au kompyuta, na mfumo utapata location kiotomatiki.'
        : 'Citizens can report fire incidents instantly via phone or computer, with automatic location detection.',
      color: 'text-primary',
      shadowClass: 'card-shadow-fire',
    },
    {
      icon: Navigation,
      title: language === 'sw' ? 'Njia Fupi kwa Zimamoto' : 'Shortest Path for Fire Rescue',
      description: language === 'sw'
        ? 'Mfumo unaonyesha njia fupi zaidi kutoka kituo cha zimamoto hadi kwenye tukio la moto.'
        : 'System displays the shortest route from the fire station to the incident location.',
      color: 'text-secondary',
      shadowClass: 'card-shadow-blue',
    },
    {
      icon: Droplets,
      title: language === 'sw' ? 'Ramani ya Hydrants za Moto' : 'Fire Hydrant Mapping',
      description: language === 'sw'
        ? 'Tazama hydrants za moto zilizo karibu na tukio, zinazofanya kazi na zisizofanya kazi.'
        : 'View nearby fire hydrants to any incident, both functional and non-functional.',
      color: 'text-green-500',
      shadowClass: 'card-shadow-success',
    },
    {
      icon: BarChart3,
      title: language === 'sw' ? 'Uchambuzi wa Hatari' : 'Risk Analysis',
      description: language === 'sw'
        ? 'Kuchambua maeneo yenye hatari kubwa ya moto na mapungufu ya huduma.'
        : 'Analyze high-risk fire areas and service coverage gaps.',
      color: 'text-accent',
      shadowClass: 'card-shadow-orange',
    },
    {
      icon: AlertTriangle,
      title: language === 'sw' ? 'Arifa za Haraka' : 'Instant Alerts',
      description: language === 'sw'
        ? 'Vikosi vya zimamoto vinapokea arifa za papo hapo pale ripoti mpya inapoingia.'
        : 'Fire rescue teams receive instant alerts when new reports come in.',
      color: 'text-red-500',
      shadowClass: 'card-shadow-fire',
    },
    {
      icon: Clock,
      title: language === 'sw' ? 'Ufuatiliaji wa Wakati Halisi' : 'Real-time Monitoring',
      description: language === 'sw'
        ? 'Dashboard ya kudhibiti matukio yote yanayoendelea na historia ya matukio.'
        : 'Dashboard for managing all ongoing incidents and incident history.',
      color: 'text-secondary',
      shadowClass: 'card-shadow-blue',
    },
    {
      icon: Shield,
      title: language === 'sw' ? 'Majibu ya Haraka' : 'Rapid Response',
      description: language === 'sw'
        ? 'Kuboresha wakati wa majibu kwa kuunganisha taarifa zote muhimu pamoja.'
        : 'Improve response time by integrating all critical information together.',
      color: 'text-primary',
      shadowClass: 'card-shadow-fire',
    },
    {
      icon: MapPin,
      title: language === 'sw' ? 'Geolocation ya Kiotomatiki' : 'Automatic Geolocation',
      description: language === 'sw'
        ? 'Kupata location ya mtoa taarifa kiotomatiki kwa usahihi wa juu.'
        : 'Automatically get the reporter\'s location with high accuracy.',
      color: 'text-green-500',
      shadowClass: 'card-shadow-success',
    },
  ];

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-balance text-3xl font-bold text-foreground sm:text-4xl">
            {t.services.title}
          </h1>
          <p className="mx-auto max-w-2xl text-pretty text-muted-foreground">
            {language === 'sw'
              ? 'Mfumo wetu unatoa huduma mbalimbali za kudhibiti dharura za moto kwa ufanisi.'
              : 'Our system provides various services for effective fire emergency management.'}
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => (
            <Card
              key={index}
              className={`rounded-3xl border-0 transition-all duration-300 hover:-translate-y-1 ${service.shadowClass}`}
            >
              <CardHeader className="pb-2">
                <div className={`mb-2 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-muted ${service.color}`}>
                  <service.icon className="h-6 w-6" />
                </div>
                <CardTitle className="text-lg">{service.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm">
                  {service.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Call to Action */}
        <div className="mt-16 text-center">
          <Card className="mx-auto max-w-2xl rounded-3xl border-0 bg-primary/5 card-shadow-fire">
            <CardContent className="py-8">
              <h2 className="mb-4 text-xl font-bold text-foreground">
                {language === 'sw' ? 'Uko tayari kutumia mfumo?' : 'Ready to use the system?'}
              </h2>
              <p className="mb-6 text-muted-foreground">
                {language === 'sw'
                  ? 'Anza kuripoti dharura za moto sasa hivi au ingia kwenye kituo cha amri.'
                  : 'Start reporting fire emergencies now or access the command center.'}
              </p>
              <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                <a
                  href="/citizen"
                  className="inline-flex items-center justify-center rounded-2xl bg-primary px-8 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  <Flame className="mr-2 h-4 w-4" />
                  {language === 'sw' ? 'Ripoti Moto' : 'Report Fire'}
                </a>
                <a
                  href="/zimamoto"
                  className="inline-flex items-center justify-center rounded-2xl bg-secondary px-8 py-3 text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/90"
                >
                  <Shield className="mr-2 h-4 w-4" />
                  {language === 'sw' ? 'Kituo cha Amri' : 'Command Center'}
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
