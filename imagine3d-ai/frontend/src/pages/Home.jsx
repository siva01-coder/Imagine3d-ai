import {
  ArrowRight,
  Sparkles,
  Box,
  Image,
  Download,
  Layers,
  Zap,
  Scan,
} from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const features = [
  {
    icon: Image,
    title: "Smart Image Recognition",
    description: "Upload an image and let AI analyze the object automatically.",
  },
  {
    icon: Box,
    title: "AI 3D Reconstruction",
    description: "Transform 2D images into detailed three-dimensional assets.",
  },
  {
    icon: Layers,
    title: "Realistic Textures",
    description: "Generate visually rich surfaces, colors and materials.",
  },
  {
    icon: Scan,
    title: "Interactive 3D Preview",
    description: "Rotate, zoom and inspect your generated 3D models.",
  },
  {
    icon: Download,
    title: "Multiple Export Formats",
    description: "Export your models in GLB, OBJ and STL formats.",
  },
  {
    icon: Zap,
    title: "Fast AI Processing",
    description: "Use cloud-powered AI reconstruction without local GPU hardware.",
  },
];

const steps = [
  ["01", "Upload Image", "Choose an object image from your device."],
  ["02", "Generate Model", "Let our AI reconstruct your object in 3D."],
  ["03", "Preview & Export", "Explore your model and download it."],
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-cream text-ink">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28 lg:pt-28 lg:pb-32">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(239,235,221,0.95)_0%,rgba(247,244,234,0)_100%)]"
          />

          <div className="relative max-w-7xl mx-auto px-5 sm:px-8 text-center">
            <div className="eyebrow-pill mb-8 shadow-xs">
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-coral shrink-0"
              />
              <Sparkles size={14} className="text-forest shrink-0" />
              <span>AI-Powered 3D Creation Studio</span>
            </div>

            <h1 className="max-w-4xl mx-auto text-4xl sm:text-6xl lg:text-[4.25rem] font-semibold tracking-[-0.03em] leading-[1.08] text-forest-deep">
              Turn Your Images
              <br />
              Into{" "}
              <span className="relative inline-block text-forest">
                3D Reality.
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 -bottom-1 h-1.5 rounded-full bg-coral-light/85"
                />
              </span>
            </h1>

            <p className="max-w-2xl mx-auto mt-7 text-base sm:text-lg text-ink-subtle leading-relaxed">
              Transform ordinary images into stunning 3D models using artificial
              intelligence. Upload, generate, preview and export.
            </p>

            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-10">
              <Link
                to="/workspace"
                className="btn-primary group w-full sm:w-auto px-7 py-3.5 text-sm sm:text-base"
              >
                <span>Create 3D Model</span>
                <ArrowRight
                  size={17}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>

              <a
                href="#how-it-works"
                className="btn-secondary w-full sm:w-auto px-7 py-3.5 text-sm sm:text-base"
              >
                Explore Features
              </a>
            </div>

            {/* Hero studio showcase */}
            <div className="mt-16 sm:mt-20 max-w-5xl mx-auto rounded-3xl border border-subtle bg-surface p-2.5 sm:p-4 shadow-[var(--shadow-elevated)]">
              <div className="rounded-2xl border border-dark-elevated bg-dark-surface studio-grid-bg overflow-hidden">
                {/* Architectural frame bar */}
                <div className="px-5 py-3.5 border-b border-cream/10 bg-dark-elevated/70 flex items-center justify-between text-xs text-cream-muted/80">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-full bg-coral"
                    />
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-full bg-cream/30"
                    />
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-full bg-forest-hover"
                    />
                  </div>
                  <span className="font-medium tracking-wide text-cream/75">
                    3D Creation Studio
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-coral-light">
                    <span className="w-1.5 h-1.5 rounded-full bg-coral" />
                    Interactive Preview
                  </span>
                </div>

                {/* Showcase centerpiece */}
                <div className="px-6 py-14 sm:py-20 lg:py-24 flex flex-col items-center justify-center text-center">
                  <div className="flex items-center gap-4 sm:gap-6 mb-8">
                    <div className="hidden sm:flex w-14 h-14 rounded-2xl bg-dark-elevated border border-cream/12 items-center justify-center text-cream/70">
                      <Image size={24} strokeWidth={1.75} />
                    </div>

                    <div className="hidden sm:block w-10 h-px bg-cream/20" />

                    <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-forest/65 border border-cream/20 flex items-center justify-center text-cream shadow-lg">
                      <Box size={44} strokeWidth={1.6} />
                      <span
                        aria-hidden="true"
                        className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-coral ring-4 ring-dark-surface"
                      />
                    </div>

                    <div className="hidden sm:block w-10 h-px bg-cream/20" />

                    <div className="hidden sm:flex w-14 h-14 rounded-2xl bg-dark-elevated border border-cream/12 items-center justify-center text-coral-light">
                      <Download size={24} strokeWidth={1.75} />
                    </div>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-cream">
                    Your 3D Creation Starts Here
                  </h2>

                  <p className="text-cream-muted/75 text-sm sm:text-base mt-2.5 max-w-md">
                    From a single image to a 3D experience.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5 text-xs text-cream/80">
                    <span className="px-3 py-1.5 rounded-full bg-dark-elevated border border-cream/12">
                      PNG & JPG Upload
                    </span>
                    <span className="px-3 py-1.5 rounded-full bg-dark-elevated border border-cream/12">
                      3D Mesh Reconstruction
                    </span>
                    <span className="px-3 py-1.5 rounded-full bg-dark-elevated border border-cream/12">
                      GLB Export Ready
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="py-20 sm:py-28 border-t border-subtle bg-cream"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mx-auto text-center mb-14 sm:mb-16">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-forest-hover mb-3">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-coral"
                />
                POWERFUL FEATURES
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-forest-deep">
                Everything You Need to Create in 3D
              </h2>
              <p className="text-ink-subtle mt-4 text-base sm:text-lg">
                From image recognition to downloadable 3D assets.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={index}
                    className="group surface-card-interactive p-7 sm:p-8 flex flex-col"
                  >
                    <div className="w-12 h-12 rounded-xl bg-cream-muted border border-subtle flex items-center justify-center text-forest mb-6 transition-colors duration-200 group-hover:bg-forest group-hover:border-forest group-hover:text-cream">
                      <Icon size={22} strokeWidth={1.9} />
                    </div>

                    <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-forest-deep mb-2.5">
                      {feature.title}
                    </h3>

                    <p className="text-sm sm:text-[15px] text-ink-subtle leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Workflow */}
        <section
          id="how-it-works"
          className="py-20 sm:py-28 border-t border-subtle bg-cream-muted/75"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mx-auto text-center mb-14 sm:mb-16">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-forest-hover mb-3">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-coral"
                />
                SIMPLE WORKFLOW
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-forest-deep">
                Three Steps to 3D
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
              {steps.map(([number, title, description]) => (
                <div
                  key={number}
                  className="surface-card p-7 sm:p-8 flex flex-col justify-between text-left"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-3xl sm:text-4xl font-semibold tracking-tight text-forest tabular-nums">
                        {number}
                      </span>
                      <span
                        aria-hidden="true"
                        className="w-8 h-1 rounded-full bg-coral-light"
                      />
                    </div>
                    <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-forest-deep mb-2.5">
                      {title}
                    </h3>
                    <p className="text-sm sm:text-[15px] text-ink-subtle leading-relaxed">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 sm:mt-14 text-center">
              <Link
                to="/workspace"
                className="btn-primary group w-full sm:w-auto px-8 py-3.5 text-sm sm:text-base"
              >
                <span>Start Creating</span>
                <ArrowRight
                  size={17}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
