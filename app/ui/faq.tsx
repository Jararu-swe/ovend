'use client';

import { useState } from 'react';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { lusitana } from '@/app/ui/fonts';
import { FadeInUp, StaggerContainer, StaggerItem } from '@/app/ui/scroll-animations';
import { CollapsePanel, TELEGRAM_SPRING } from '@/app/ui/motion/primitives';

const faqs = [
  {
    question: "What is Vendle?",
    answer: "Vendle is an e-commerce platform built specifically for online vendors to turn their social media audience into loyal customers. It lets you create a beautiful online storefront, manage inventory, process payments, and track orders from a single mobile-friendly dashboard."
  },
  {
    question: "Do I need any skills to set up a store?",
    answer: "Not at all. You can set up your store in under 3 minutes using our intuitive theme editor. No coding or technical knowledge is required—just pick a theme, add your brand colors, and start selling."
  },
  {
    question: "How do I share my store with customers?",
    answer: "Once your store is ready, you'll receive a unique custom link (e.g., vendle.com.ng/s/your-store-name). You can easily copy and paste this link into your Instagram bio, WhatsApp status, or Twitter profile."
  },
  {
    question: "Can I offer discounts to my customers?",
    answer: "Yes! Vendle has a built-in discount system. You can create percentage-based or fixed-amount discount codes right from your dashboard to run sales and promotional campaigns."
  },
  {
    question: "How do shoppers find my products?",
    answer: "Along with sharing your direct store link on your social media platforms, your shop can also be featured on the Vendle Explore page, allowing new customers to discover your products and shop directly."
  },
  {
    question: "How do I track my orders?",
    answer: "You can track all your orders in real time from your Vendle dashboard. Each order is updated with its current status—new, in progress, or fulfilled—so you always know where things stand."
  }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="bg-[#FAF8F4] py-24 px-6 md:px-12 border-t border-[#E6E0D4]">
      <div className="mx-auto max-w-3xl">
        <FadeInUp>
          <div className="text-center mb-14">
            <h2 className={`${lusitana.className} text-3xl md:text-5xl font-bold text-[#141917] mb-3`}>
              Frequently Asked Questions
            </h2>
            <p className="text-[#5C6460]">
              Everything you need to know about setting up and running your Vendle store.
            </p>
          </div>
        </FadeInUp>

        <StaggerContainer className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <StaggerItem key={index}>
                <div
                  className={`rounded-2xl border transition-colors duration-150 ${
                    isOpen
                      ? 'border-[#0E6B47]/40 bg-white'
                      : 'border-[#E6E0D4] bg-white/80 hover:border-[#141917]/20 hover:bg-white'
                  }`}
                >
                  <button
                    onClick={() => toggleFAQ(index)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className={`font-semibold transition-colors ${isOpen ? 'text-[#0E6B47]' : 'text-[#141917]'}`}>
                      {faq.question}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={TELEGRAM_SPRING}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                        isOpen ? 'bg-[#E7F3ED] text-[#0E6B47]' : 'bg-[#F3EFE6] text-[#5C6460]'
                      }`}
                    >
                      <ChevronDownIcon className="h-4 w-4" />
                    </motion.span>
                  </button>

                  <CollapsePanel isOpen={isOpen}>
                    <p className="px-6 pb-6 pt-0 text-sm md:text-base text-[#5C6460] leading-relaxed">
                      {faq.answer}
                    </p>
                  </CollapsePanel>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}
