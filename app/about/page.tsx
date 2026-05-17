'use client';

import { Target, Users, MapPin, BarChart3, Navigation, Droplets } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { NationalEmblem } from '@/components/icons/national-emblem';
import { useLanguage } from '@/lib/i18n/language-context';

export default function AboutPage() {
  const { t, language } = useLanguage();

  const objectives = [
    {
      icon: MapPin,
      text: language === 'sw'
        ? 'Kuandaa ramani na kutathmini usambazaji wa anga, utendaji, na mapungufu ya hydrants za moto katika kata zenye hatari kubwa zilizochaguliwa Dar es Salaam.'
        : 'To map and assess the current spatial distribution, functionality, and coverage gaps of fire hydrants across selected high-risk wards in Dar es Salaam.',
    },
    {
      icon: Users,
      text: language === 'sw'
        ? 'Kubuni na kuendeleza jukwaa la Web GIS linalowawezesha wananchi na maafisa kuripoti matukio ya moto kwa wakati halisi na geolocation ya kiotomatiki.'
        : 'To design and develop a user-friendly Web GIS platform that enables citizens and officials to report fire incidents in real time with automatic geolocation.',
    },
    {
      icon: Droplets,
      text: language === 'sw'
        ? 'Kuunganisha tabaka la nguvu la hydrant za moto ambalo hutambua na kupanga kiotomatiki hydrants zinazofanya kazi zilizo karibu na eneo lolote la moto lililoripotiwa.'
        : 'To integrate a dynamic fire hydrant layer that automatically identifies and ranks the nearest functional hydrants to any reported fire location.',
    },
    {
      icon: BarChart3,
      text: language === 'sw'
        ? 'Kujumuisha zana za uchambuzi wa anga (proximity buffers, hotspot mapping, na risk zoning) kwa ajili ya kuweka kipaumbele majibu ya dharura na kutambua maeneo ya hatari kubwa yasiyokuwa na hydrants.'
        : 'To incorporate spatial analysis tools (proximity buffers, hotspot mapping, and risk zoning) for prioritizing emergency response and identifying hydrant-deficient high-risk areas.',
    },
    {
      icon: Navigation,
      text: language === 'sw'
        ? 'Kuendeleza algorithm ya njia fupi kutoka kituo cha zimamoto hadi kwenye tukio na kutoka kwenye tukio hadi kwenye hydrant ya karibu inayofanya kazi, kuboresha wakati wa kusafiri na umbali wa zimamoto.'
        : 'To develop a routing algorithm for determining the shortest path from the nearest fire station to the incident and from the incident to the nearest functional hydrant, optimizing firefighter travel time and distance.',
    },
  ];

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-12 text-center">
          <div className="mb-6 flex justify-center">
            <NationalEmblem size={80} />
          </div>
          <h1 className="mb-4 text-balance text-3xl font-bold text-foreground sm:text-4xl">
            {t.about.title}
          </h1>
          <p className="mx-auto max-w-2xl text-pretty text-muted-foreground">
            {t.about.description}
          </p>
        </div>

        {/* Project Title */}
        <Card className="mb-8 rounded-3xl border-0 card-shadow-blue">
          <CardContent className="py-8 text-center">
            <h2 className="mb-2 text-xl font-bold text-secondary sm:text-2xl">
              {language === 'sw'
                ? 'Utengenezaji wa Mfumo wa Web GIS kwa Kuripoti na Kudhibiti Dharura za Moto Dar es Salaam'
                : 'Development of a Web GIS-Based System for Fire Emergency Reporting and Management in Dar es Salaam'}
            </h2>
            <p className="text-muted-foreground">
              {t.about.forDissertation} Master&apos;s Degree
            </p>
          </CardContent>
        </Card>

        {/* General Objective */}
        <Card className="mb-8 rounded-3xl border-0 card-shadow-fire">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              {language === 'sw' ? 'Lengo Kuu' : 'General Objective'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              {language === 'sw'
                ? 'Kuendeleza mfumo wa Web GIS kwa ajili ya kuripoti na kudhibiti dharura za moto kwa wakati halisi Dar es Salaam ambao unaunganisha ramani ya hydrants za moto ili kuboresha kasi ya majibu na udhibiti wa hatari ya moto.'
                : 'To develop a Web GIS-based system for real-time fire emergency reporting and management in Dar es Salaam that integrates fire hydrant mapping to improve response speed and fire risk control.'}
            </p>
          </CardContent>
        </Card>

        {/* Specific Objectives */}
        <div className="mb-8">
          <h2 className="mb-6 text-xl font-bold text-foreground">
            {language === 'sw' ? 'Malengo Mahususi' : 'Specific Objectives'}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {objectives.map((objective, index) => (
              <Card key={index} className="rounded-2xl border-0 card-shadow-orange">
                <CardContent className="flex gap-4 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <objective.icon className="h-5 w-5 text-primary" />
                  </div>
                  <p className="text-sm text-muted-foreground">{objective.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Tech Stack */}
        <Card className="rounded-3xl border-0 card-shadow-success">
          <CardHeader>
            <CardTitle>{language === 'sw' ? 'Teknolojia Zilizotumika' : 'Technology Stack'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl bg-muted p-4">
                <p className="text-sm font-medium">Frontend</p>
                <p className="text-xs text-muted-foreground">Next.js, Leaflet.js, Tailwind CSS</p>
              </div>
              <div className="rounded-xl bg-muted p-4">
                <p className="text-sm font-medium">GIS Software</p>
                <p className="text-xs text-muted-foreground">QGIS, ArcGIS</p>
              </div>
              <div className="rounded-xl bg-muted p-4">
                <p className="text-sm font-medium">Database</p>
                <p className="text-xs text-muted-foreground">PostgreSQL, PostGIS, pgRouting</p>
              </div>
              <div className="rounded-xl bg-muted p-4">
                <p className="text-sm font-medium">Server</p>
                <p className="text-xs text-muted-foreground">GeoServer</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
