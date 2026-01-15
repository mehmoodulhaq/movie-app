'use client';

import Button from '@/components/Button';
import Input from '@/components/Input';

export default function ThemeTest() {
  return (
    <div className="min-h-screen bg-background-default p-8">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Header */}
        <div>
          <h1 className="h1 text-primary-500 mb-2">Theme Test Page</h1>
          <p className="body-lg text-neutral-100">
            Verify that all theme colors and components are working correctly
          </p>
        </div>

        {/* Colors Section */}
        <section className="space-y-6">
          <h2 className="h2 text-neutral-100">Color Palette</h2>

          {/* Primary Colors */}
          <div className="space-y-2">
            <h3 className="h4 text-neutral-100">Primary</h3>
            <div className="flex flex-wrap gap-4">
              {[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((shade) => (
                <div key={shade} className="space-y-1">
                  <div
                    className={`w-20 h-20 rounded-lg bg-primary-${shade as any}`}
                  />
                  <p className="text-xs text-neutral-300">{shade}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Error Colors */}
          <div className="space-y-2">
            <h3 className="h4 text-neutral-100">Error</h3>
            <div className="flex flex-wrap gap-4">
              {[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((shade) => (
                <div key={shade} className="space-y-1">
                  <div
                    className={`w-20 h-20 rounded-lg bg-error-${shade as any}`}
                  />
                  <p className="text-xs text-neutral-300">{shade}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Background Colors */}
          <div className="space-y-2">
            <h3 className="h4 text-neutral-100">Background</h3>
            <div className="flex flex-wrap gap-4">
              {[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((shade) => (
                <div key={shade} className="space-y-1">
                  <div
                    className={`w-20 h-20 rounded-lg bg-background-${shade as any} border border-neutral-400`}
                  />
                  <p className="text-xs text-neutral-300">{shade}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Typography Section */}
        <section className="space-y-4">
          <h2 className="h2 text-neutral-100">Typography</h2>
          <h1 className="h1">Heading 1</h1>
          <h2 className="h2">Heading 2</h2>
          <h3 className="h3">Heading 3</h3>
          <h4 className="h4">Heading 4</h4>
          <h5 className="h5">Heading 5</h5>
          <h6 className="h6">Heading 6</h6>
          <p className="body-lg">Body Large</p>
          <p className="body-regular">Body Regular</p>
          <p className="body-sm">Body Small</p>
          <p className="body-xs">Body Extra Small</p>
          <p className="caption">Caption</p>
        </section>

        {/* Buttons Section */}
        <section className="space-y-6">
          <h2 className="h2 text-neutral-100">Buttons</h2>

          {/* Variants */}
          <div className="space-y-3">
            <h3 className="h4 text-neutral-100">Variants</h3>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" size="md">
                Primary
              </Button>
              <Button variant="secondary" size="md">
                Secondary
              </Button>
              <Button variant="ghost" size="md">
                Ghost
              </Button>
              <Button variant="error" size="md">
                Error
              </Button>
            </div>
          </div>

          {/* Sizes */}
          <div className="space-y-3">
            <h3 className="h4 text-neutral-100">Sizes</h3>
            <div className="flex flex-wrap gap-3 items-center">
              <Button variant="primary" size="sm">
                Small
              </Button>
              <Button variant="primary" size="md">
                Medium
              </Button>
              <Button variant="primary" size="lg">
                Large
              </Button>
            </div>
          </div>

          {/* States */}
          <div className="space-y-3">
            <h3 className="h4 text-neutral-100">States</h3>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" size="md" disabled>
                Disabled
              </Button>
              <Button variant="primary" size="md" isLoading loadingText="Loading">
                Loading
              </Button>
              <Button variant="primary" size="md" fullWidth>
                Full Width
              </Button>
            </div>
          </div>
        </section>

        {/* Input Section */}
        <section className="space-y-6">
          <h2 className="h2 text-neutral-100">Input</h2>
          <div className="space-y-4">
            <Input placeholder="Default input" />
            <Input
              label="With label"
              placeholder="Input with label"
            />
            <Input
              label="With error"
              placeholder="Input with error"
              error="This field is required"
            />
            <Input
              label="Disabled"
              placeholder="Disabled input"
              disabled
            />
          </div>
        </section>

        {/* Cards Section */}
        <section className="space-y-6">
          <h2 className="h2 text-neutral-100">Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card">
                <h3 className="h5 text-neutral-100 mb-2">Card {i}</h3>
                <p className="body-regular text-neutral-300">
                  This is a card component showcasing the card style from your theme.
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Badges Section */}
        <section className="space-y-6">
          <h2 className="h2 text-neutral-100">Badges</h2>
          <div className="flex flex-wrap gap-3">
            <span className="badge-primary">Primary Badge</span>
            <span className="badge-error">Error Badge</span>
            <span className="badge-neutral">Neutral Badge</span>
          </div>
        </section>
      </div>
    </div>
  );
}
