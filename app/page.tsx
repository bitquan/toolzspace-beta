import Link from 'next/link';
import { 
  QrCode, FileText, Calendar, Image, Database, 
  Code, FolderOpen, Type, UserCircle, Ruler 
} from 'lucide-react';

const studios = [
  {
    id: 'qr',
    name: 'QR Studio',
    icon: QrCode,
    description: 'Create, manage, and track QR codes',
    status: 'active',
  },
  {
    id: 'invoices',
    name: 'Invoices Pro',
    icon: FileText,
    description: 'Professional invoice generation and management',
    status: 'active',
  },
  {
    id: 'bookings',
    name: 'Bookings Mini',
    icon: Calendar,
    description: 'Simple appointment scheduling',
    status: 'coming-soon',
  },
  {
    id: 'media',
    name: 'Media Studio',
    icon: Image,
    description: 'Image and video tools',
    status: 'active',
  },
  {
    id: 'data',
    name: 'Data Studio',
    icon: Database,
    description: 'Data transformation and analysis',
    status: 'coming-soon',
  },
  {
    id: 'devtools',
    name: 'DevTools',
    icon: Code,
    description: 'Developer utilities',
    status: 'coming-soon',
  },
  {
    id: 'files',
    name: 'Files Studio',
    icon: FolderOpen,
    description: 'File conversion and management',
    status: 'coming-soon',
  },
  {
    id: 'text',
    name: 'Text Studio',
    icon: Type,
    description: 'Text processing tools',
    status: 'coming-soon',
  },
  {
    id: 'identity',
    name: 'Identity Studio',
    icon: UserCircle,
    description: 'Identity and credential tools',
    status: 'coming-soon',
  },
  {
    id: 'measure',
    name: 'Measure Studio',
    icon: Ruler,
    description: 'Conversion and measurement tools',
    status: 'coming-soon',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Toolzspace
            </h1>
            <div className="flex gap-4">
              <Link 
                href="/auth/signin" 
                className="px-4 py-2 text-sm font-medium text-white/80 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link 
                href="/auth/signup" 
                className="px-4 py-2 text-sm font-medium bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold mb-4">
            Professional Tools.
            <br />
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Pay Only For What You Need.
            </span>
          </h2>
          <p className="text-xl text-white/60 mb-8">
            23 free tools. 10 premium studios. $2/month per studio.
          </p>
          <Link
            href="/tools"
            className="inline-block px-8 py-3 text-lg font-medium bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg hover:bg-white/20 transition-all"
          >
            Explore Free Tools
          </Link>
        </div>

        {/* Studios Grid */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold mb-8">Premium Studios</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {studios.map((studio) => {
              const Icon = studio.icon;
              return (
                <Link
                  key={studio.id}
                  href={`/studios/${studio.id}`}
                  className="group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-white/10 hover:border-purple-500/50 transition-all"
                >
                  {studio.status === 'coming-soon' && (
                    <div className="absolute top-4 right-4 px-3 py-1 text-xs font-medium bg-purple-500/20 text-purple-300 rounded-full">
                      Coming Soon
                    </div>
                  )}
                  <Icon className="w-12 h-12 text-purple-400 mb-4 group-hover:text-pink-400 transition-colors" />
                  <h4 className="text-xl font-semibold mb-2">{studio.name}</h4>
                  <p className="text-white/60 text-sm mb-4">{studio.description}</p>
                  {studio.status === 'active' && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-white/40">$2/month</span>
                      <span className="text-sm font-medium text-purple-400 group-hover:text-pink-400">
                        Learn more →
                      </span>
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {/* How It Works */}
        <div className="text-center py-16 border-t border-white/10">
          <h3 className="text-2xl font-bold mb-12">How It Works</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-400">1</span>
              </div>
              <h4 className="text-lg font-semibold mb-2">Choose Your Studios</h4>
              <p className="text-white/60 text-sm">
                Pick only the studios you need. No bundles, no waste.
              </p>
            </div>
            <div>
              <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-400">2</span>
              </div>
              <h4 className="text-lg font-semibold mb-2">Subscribe for $2/mo</h4>
              <p className="text-white/60 text-sm">
                Each studio is just $2 per month. Cancel anytime.
              </p>
            </div>
            <div>
              <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-400">3</span>
              </div>
              <h4 className="text-lg font-semibold mb-2">Start Creating</h4>
              <p className="text-white/60 text-sm">
                Full access to your studios. Data stays with you.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between text-sm text-white/40">
            <p>© 2024 Toolzspace. Built with Next.js, Supabase, and Stripe.</p>
            <div className="flex gap-6">
              <Link href="/about" className="hover:text-white/60 transition-colors">
                About
              </Link>
              <Link href="/privacy" className="hover:text-white/60 transition-colors">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-white/60 transition-colors">
                Terms
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
