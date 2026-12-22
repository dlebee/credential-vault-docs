import type { Lesson } from '../types.ts'
import { labHTML, runLab, on, cls, text, type Beat } from '../../ui/lab.ts'
import { shot } from '../../ui/shot.ts'

const svg = `<svg class="viz" viewBox="0 0 720 210" role="img" aria-label="Every connection out of a vault goes through its rules. A host on the list is allowed and counted on the Activity tab; any other host is refused and listed as refused.">
  <g class="box on" id="d"><rect x="14" y="70" width="150" height="70" rx="12"/></g>
  <text x="89" y="100" text-anchor="middle" class="label">a plugin</text>
  <text x="89" y="120" text-anchor="middle" class="tiny">in vault work</text>
  <path class="wire" id="w1" d="M164 105 L250 105"/>
  <g class="box" id="rules"><rect x="250" y="40" width="200" height="130" rx="12"/></g>
  <text x="350" y="66" text-anchor="middle" class="label">Rules</text>
  <text x="270" y="92" class="sub">api.github.com:443</text>
  <text x="270" y="112" class="sub">github.com:443</text>
  <text x="270" y="132" class="sub">aks-prod…azmk8s.io:443</text>
  <path class="wire" id="ok" d="M450 80 L560 60"/>
  <path class="wire" id="no" d="M450 140 L560 160"/>
  <g class="box ghost" id="good"><rect x="560" y="30" width="146" height="56" rx="10"/></g>
  <text x="633" y="62" text-anchor="middle" class="sub">api.github.com ✓</text>
  <g class="box ghost" id="bad"><rect x="560" y="132" width="146" height="56" rx="10"/></g>
  <text x="633" y="164" text-anchor="middle" class="sub" id="bad-t">example.net ✗</text>
</svg>`

const beats: Beat[] = [
  { say: 'A plugin connects to a host on the list: allowed, and counted on Activity.', draw: (s) => { on(s, '#w1', '#ok'); cls(s, '#good', 'on', 'ghost') }, hold: 2200 },
  { say: 'Any other host is refused. Activity lists the refusal and which plugin tried.', draw: (s) => { on(s, '#no'); cls(s, '#bad', 'bad', 'ghost') }, hold: 2400 },
  { say: 'Block a rule to refuse it for good. Unblocking asks for your approval.', draw: (s) => text(s, '#bad-t', 'blocked'), hold: 2400 },
]

export const rules: Lesson = {
  id: 'use/rules',
  title: 'Rules and activity',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Use · Everyday</span>
      <h1>Rules and <span class="grad">activity</span></h1>
      <p class="lead">A vault can reach only the internet hosts on its <strong>rules</strong>. Plugins bring their own
      hosts; anything new needs your approval. The Activity tab shows what actually happened.</p>

      ${labHTML('lab-rules', 'Allowed, refused, blocked', svg, beats)}

      <h2 id="rules"><span class="step">1</span>The Rules tab</h2>
      ${shot('rules.png', 'The Rules tab: a sortable table of hosts with Added by, Provided by, Kind and Added, and a legend for fixed, your value, asked and blocked.', 'Click a column to sort; click again to reverse.')}
      <div class="table"><table>
        <tr><th>Kind</th><th>Means</th></tr>
        <tr><td>fixed</td><td>The plugin’s own host, approved when you added it</td></tr>
        <tr><td>asked</td><td>Approved by you later, such as a cluster address</td></tr>
        <tr><td>blocked</td><td>Refused, and never asked about again. Unblocking asks for your approval</td></tr>
      </table></div>
      <p><b>Added by</b> names the plugin a rule is for, and <b>Provided by</b> the plugin that listed it: a cluster that
      Kubernetes added from Azure CLI shows <i>kubernetes</i> and <i>azure-cli</i>.</p>

      <div class="callout warn"><strong class="t">Rules belong to the vault</strong>
      <p>Plugins define rules, but the vault applies them to every plugin in it. A rule can’t be removed, only blocked;
      removing a plugin or a cluster removes the rules that only it used.</p></div>

      <h2 id="activity"><span class="step">2</span>Activity: network and audit</h2>
      ${shot('activity.png', 'Activity, Network: totals in and out, connections, rules used, refused, a Traffic by rule table and a Refused table.', '<b>Network</b>: traffic by rule, and every refused connection.')}
      ${shot('audit.png', 'Activity, Audit: a table with Time, Who, Kind and What happened.', '<b>Audit</b>: every unlock, install, sign-in and approval.')}
      <div class="callout ok"><strong class="t">Kept outside the vault</strong>
      <p>The audit log lives on your Mac, outside the vault, and plugins can only add to it. It never holds a token.</p></div>`
    return runLab(root, 'lab-rules', beats)
  },
}
