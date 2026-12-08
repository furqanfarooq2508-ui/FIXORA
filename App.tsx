/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminDashboard } from './components/AdminDashboard';
import { BookingPage } from './components/BookingPage';
import { BrandsSection } from './components/BrandsSection';
import { CinematicIntro } from './components/CinematicIntro';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { OffersSection } from './components/OffersSection';
import { PhoneRepairLab } from './components/PhoneRepairLab';
import { PriceEstimator } from './components/PriceEstimator';
import { ReviewsSection } from './components/ReviewsSection';
import { ServicesSection } from './components/ServicesSection';
import { TrackRepairPage } from './components/TrackRepairPage';
import { WarrantyAndFaqSection } from './components/WarrantyAndFaqSection';
import { WhyChooseSection } from './components/WhyChooseSection';
import {
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_SERVICES,
} from './data/defaults';
import {
  fetchActiveOffers,
  fetchApprovedReviews,
  fetchBusinessSettings,
  fetchGalleryItems,
  fetchModelPrices,
  fetchServices,
} from './lib/firestoreService';
import type {
  BusinessSettings,
  CustomerReview,
  GalleryItem,
  ModelPriceItem,
  PageView,
  RepairServiceItem,
  SpecialOffer,
} from './types';

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('fixora_intro_seen') !== '1';
    } catch {
      return true;
    }
  });

  const [currentView, setCurrentView] = useState<PageView>('home');
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<string>('');
  const [bookingPrefill, setBookingPrefill] = useState<{
    brand?: string;
    model?: string;
    service?: string;
  }>({});
  const [trackPrefill, setTrackPrefill] = useState<{
    repairId?: string;
    phone?: string;
  }>({});

  const [services, setServices] = useState<RepairServiceItem[]>(DEFAULT_SERVICES);
  const [hasFirestoreServices, setHasFirestoreServices] = useState(false);
  const [modelPrices, setModelPrices] = useState<ModelPriceItem[]>([]);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [offers, setOffers] = useState<SpecialOffer[]>([]);
  const [settings, setSettings] = useState<BusinessSettings>(
    DEFAULT_BUSINESS_SETTINGS,
  );
  const [loadingPublic, setLoadingPublic] = useState(true);

  const loadPublicData = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const [svcData, mpData, revData, galData, offData, bizData] =
        await Promise.all([
          fetchServices().catch(() => []),
          fetchModelPrices().catch(() => []),
          fetchApprovedReviews().catch(() => []),
          fetchGalleryItems().catch(() => []),
          fetchActiveOffers().catch(() => []),
          fetchBusinessSettings().catch(() => null),
        ]);

      if (svcData.length > 0) {
        setServices(svcData);
        setHasFirestoreServices(true);
      } else {
        setServices(DEFAULT_SERVICES);
        setHasFirestoreServices(false);
      }
      setModelPrices(mpData);
      setReviews(revData);
      setGalleryItems(galData);
      setOffers(offData);
      if (bizData) {
        setSettings(bizData);
      }
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  const handleIntroComplete = () => {
    try {
      sessionStorage.setItem('fixora_intro_seen', '1');
    } catch {
      // ignore
    }
    setShowIntro(false);
  };

  const handleNavigate = (view: PageView, sectionId?: string) => {
    setCurrentView(view);
    if (view === 'home' && sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBookWithSelection = (
    brand?: string,
    model?: string,
    service?: string,
  ) => {
    setBookingPrefill({ brand, model, service });
    handleNavigate('book');
  };

  const handleSelectBrandFromCards = (brandName: string) => {
    setSelectedBrandFilter(brandName);
    handleNavigate('home', 'estimator');
  };

  const handleGoTrack = (repairId: string, phone: string) => {
    setTrackPrefill({ repairId, phone });
    handleNavigate('track');
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#080D1A] text-white flex flex-col">
        {showIntro && <CinematicIntro onComplete={handleIntroComplete} />}

        <Navbar currentView={currentView} onNavigate={handleNavigate} />

        <div className="flex-1">
          {currentView === 'home' && (
            <main>
              <HeroSection
                settings={settings}
                onBookRepair={() => handleBookWithSelection()}
                onExploreServices={() => handleNavigate('home', 'services')}
              />

              <OffersSection
                offers={offers}
                onBookOffer={() => handleBookWithSelection()}
              />

              <ServicesSection
                services={services}
                loading={loadingPublic}
                selectedBrandFilter={selectedBrandFilter}
                onClearBrandFilter={() => setSelectedBrandFilter('')}
                onBookService={(serviceName) =>
                  handleBookWithSelection(
                    selectedBrandFilter || undefined,
                    undefined,
                    serviceName,
                  )
                }
              />

              <BrandsSection onSelectBrand={handleSelectBrandFromCards} />

              <PhoneRepairLab
                onBookService={(serviceName) =>
                  handleBookWithSelection(undefined, undefined, serviceName)
                }
              />

              <PriceEstimator
                services={services}
                modelPrices={modelPrices}
                settings={settings}
                preselectedBrand={selectedBrandFilter || undefined}
                onBookWithSelection={(brand, model, serviceName) =>
                  handleBookWithSelection(brand, model, serviceName)
                }
              />

              <WhyChooseSection />

              <AboutSection settings={settings} />

              <GallerySection items={galleryItems} loading={loadingPublic} />

              <ReviewsSection reviews={reviews} loading={loadingPublic} />

              <WarrantyAndFaqSection />

              <ContactSection
                settings={settings}
                onBookRepair={() => handleBookWithSelection()}
              />
            </main>
          )}

          {currentView === 'book' && (
            <BookingPage
              services={services}
              settings={settings}
              initialBrand={bookingPrefill.brand}
              initialModel={bookingPrefill.model}
              initialService={bookingPrefill.service}
              onBackHome={() => handleNavigate('home', 'hero')}
              onGoTrack={handleGoTrack}
            />
          )}

          {currentView === 'track' && (
            <TrackRepairPage
              initialRepairId={trackPrefill.repairId}
              initialPhone={trackPrefill.phone}
              onBackHome={() => handleNavigate('home', 'hero')}
              onBookRepair={() => handleBookWithSelection()}
            />
          )}

          {currentView === 'admin' && (
            <AdminDashboard
              services={services}
              hasFirestoreServices={hasFirestoreServices}
              modelPrices={modelPrices}
              galleryItems={galleryItems}
              settings={settings}
              onRefreshPublicData={loadPublicData}
              onBackHome={() => handleNavigate('home', 'hero')}
            />
          )}
        </div>

        <Footer settings={settings} onNavigate={handleNavigate} />
      </div>
    </ErrorBoundary>
  );
}
