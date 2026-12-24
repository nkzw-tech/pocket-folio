import { PageHeader } from '@nkzw/design';
import { AgentSetup } from '../src/app/agent-setup';
import { text } from '../src/i18n/text';
import '../src/app/settings.css';

export default function Agents() {
  return (
    <main className="shell settings">
      <PageHeader divider={false} title={text('Connect your agent')} />
      <AgentSetup guide />
    </main>
  );
}
