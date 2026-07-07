import { Languages, Github, Twitter, Linkedin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div className="col-span-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient">
                <Languages className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold">LinguaAI Pro</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-slate-500">
              Next generation AI translation platform for individuals and teams.
            </p>
            <div className="mt-4 flex gap-3 text-slate-500">
              <Github className="h-5 w-5 hover:text-brand-600 cursor-pointer" />
              <Twitter className="h-5 w-5 hover:text-brand-600 cursor-pointer" />
              <Linkedin className="h-5 w-5 hover:text-brand-600 cursor-pointer" />
            </div>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold">Product</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li>Translator</li>
              <li>AI Tools</li>
              <li>Dashboard</li>
              <li>Pricing</li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold">Company</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li>About</li>
              <li>Blog</li>
              <li>Careers</li>
              <li>Contact</li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold">Legal</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 dark:border-slate-800 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} LinguaAI Pro. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
