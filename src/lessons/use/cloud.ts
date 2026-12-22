import type { Lesson } from '../types.ts'
import { labHTML, runLab, on, cls, text, type Beat } from '../../ui/lab.ts'
import { shot } from '../../ui/shot.ts'

const svg = `<svg class="viz" viewBox="0 0 720 210" role="img" aria-label="Signing in with a token: the app opens its own secure window, drawn by Credential Vault rather than the plugin. What you paste goes straight to the plugin's program in the vault; the plugin's screen only learns it was delivered.">
  <g class="box on" id="tab"><rect x="14" y="56" width="170" height="100" rx="12"/></g>
  <text x="99" y="90" text-anchor="middle" class="label">Linode tab</text>
  <text x="99" y="114" text-anchor="middle" class="tiny" id="tab-s">Sign in with a token…</text>
  <path class="wire" id="w1" d="M184 106 L250 106"/>
  <g class="box ghost" id="prompt"><rect x="250" y="30" width="220" height="150" rx="12"/></g>
  <text x="360" y="58" text-anchor="middle" class="label">Linode wants an API token</text>
  <text x="360" y="78" text-anchor="middle" class="tiny">For vault work</text>
  <g class="box" id="field"><rect x="270" y="92" width="180" height="26" rx="6"/></g>
  <text x="280" y="110" class="sub" id="field-t"></text>
  <text x="360" y="140" text-anchor="middle" class="tiny">Drawn by Credential Vault, not by the plugin</text>
  <text x="360" y="164" text-anchor="middle" class="tiny">Cancel · Save to work</text>
  <path class="wire" id="w2" d="M470 106 L530 106"/>
  <g class="box ghost" id="vault"><rect x="530" y="40" width="176" height="130" rx="14"/></g>
  <text x="618" y="72" text-anchor="middle" class="label">vault work</text>
  <text x="618" y="106" text-anchor="middle" class="sub hide" id="v1">linode-cli signed in</text>
</svg>`

const beats: Beat[] = [
  { say: 'Sign in with a token… opens a secure window that the app draws, not the plugin.', draw: (s) => { on(s, '#w1'); cls(s, '#prompt', 'on', 'ghost') }, hold: 2200 },
  { say: 'Paste the token you created on the provider’s site, then Save to work.', draw: (s) => { on(s, '#field'); text(s, '#field-t', '••••••••••••••••') }, hold: 2200 },
  { say: 'It goes straight into the vault. The plugin’s screen only hears “delivered”.', draw: (s) => {
      on(s, '#w2'); cls(s, '#vault', 'on', 'ghost'); cls(s, '#v1', '', 'hide'); text(s, '#tab-s', 'Signed in as you@example.com')
    }, hold: 2600 },
]

export const cloud: Lesson = {
  id: 'use/cloud',
  title: 'Azure, DigitalOcean, Linode',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Use · Plugins</span>
      <h1>Cloud <span class="grad">sign-ins</span></h1>
      <p class="lead">Each cloud plugin signs its CLI in inside the vault: <code>az</code>, <code>doctl</code>,
      <code>linode-cli</code>. Their clusters then show up in Kubernetes, and Azure also serves Azure DevOps to Git.</p>

      <h2 id="azure"><span class="step">1</span>Azure CLI: a device code</h2>
      <p>Press <b>Sign in to Azure</b>. The tab shows a code; open <code>https://microsoft.com/devicelogin</code>, enter it
      and sign in. Every enabled subscription of the account is used: Kubernetes lists AKS clusters from all of them. For
      AKS clusters that use Entra sign-in, add the optional <b>kubelogin</b> tool on the same tab.</p>
      ${shot('azure.png', 'The Azure CLI tab signed in: account, tenant, a subscriptions table, Sign in again and Sign out, and a Tools table with az and kubelogin.', 'Azure CLI, signed in.')}

      <h2 id="token"><span class="step">2</span>DigitalOcean and Linode: a token</h2>
      <p>Both sign in with an API token you create on their site: DigitalOcean under <b>API → Tokens</b>, Linode under
      <b>Profile → API Tokens</b>. For Linode clusters, give the token Kubernetes read access.</p>
      ${labHTML('lab-token', 'A token, typed where the plugin can’t see it', svg, beats)}

      <div class="callout ok"><strong class="t">What just happened</strong>
      <p>The token went from the secure window to the plugin’s program in the vault. The plugin’s own screen, the app’s
      page and the audit log never held it.</p></div>

      ${shot('linode.png', 'The Linode tab signed in as lab@example.com with an account table and a Kubernetes clusters table.', 'Linode, signed in. It reaches only api.linode.com.')}

      <div class="callout warn"><strong class="t">Signing in from a throwaway browser</strong>
      <p>Next to a device code, <b>Open in a throwaway browser</b> opens a separate browser box that keeps nothing and is
      erased when it closes. The first time, the app downloads it, about 1 GB.</p>
      <p>Once you have it, DigitalOcean and Linode also show <b>Create one in a throwaway browser</b>. Sign in there,
      create the token, paste it in the bar at the top and press <b>Send to vault</b>. The box closes by itself.</p></div>

      <p>Next: a terminal inside the vault.</p>`
    return runLab(root, 'lab-token', beats)
  },
}
