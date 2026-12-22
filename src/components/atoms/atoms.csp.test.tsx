import type { ReactElement } from 'react';
import { renderToString } from 'react-dom/server';
import { Tabs } from '@/components/molecules';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Input,
  ProgressBar,
  Select,
  Skeleton,
  Spinner,
  Switch,
} from './index';

/*
 * The Content-Security-Policy has no 'unsafe-inline' for styles: a `style="..."` attribute
 * or an un-nonced <style> tag in the server HTML is blocked by the browser (and reported).
 * Animation libraries add those easily (e.g. motion's `initial`/`animate` props), so every
 * animated atom is rendered on the "server" here and checked.
 */
const SAMPLES: Record<string, ReactElement> = {
  button: <Button startIcon="plus">Save</Button>,
  'button-loading': (
    <Button loading variant="danger" shape="pill">
      Delete
    </Button>
  ),
  'button-icon': (
    <Button iconOnly aria-label="Close" variant="ghost">
      x
    </Button>
  ),
  checkbox: <Checkbox defaultChecked indeterminate />,
  switch: <Switch defaultChecked size="sm" />,
  badge: (
    <Badge tone="success" pulse appearance="outline">
      Online
    </Badge>
  ),
  card: (
    <Card interactive selected variant="elevated">
      Body
    </Card>
  ),
  input: <Input invalid placeholder="Email" />,
  select: <Select options={[{ value: 'a', label: 'A' }]} startIcon="globe" invalid />,
  spinner: <Spinner variant="dots" />,
  skeleton: <Skeleton className="h-4" />,
  progress: <ProgressBar value={40} label="Upload" tone="success" />,
  avatar: <Avatar name="Budi Santoso" />,
  tabs: (
    <Tabs
      ariaLabel="Sections"
      value="a"
      onChange={() => undefined}
      items={[
        { value: 'a', label: 'A', count: 2 },
        { value: 'b', label: 'B' },
      ]}
    >
      Panel
    </Tabs>
  ),
};

describe('atoms are strict-CSP safe when server rendered', () => {
  it.each(Object.entries(SAMPLES))('%s renders no inline style', (_name, element) => {
    const html = renderToString(element);

    expect(html).not.toMatch(/\sstyle=/i);
    expect(html).not.toMatch(/<style/i);
  });
});
