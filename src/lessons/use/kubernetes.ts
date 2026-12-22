import type { Lesson } from '../types.ts'
import { labHTML, runLab, on, cls, text, type Beat } from '../../ui/lab.ts'
import { shot } from '../../ui/shot.ts'

const svg = `<svg class="viz" viewBox="0 0 720 230" role="img" aria-label="Kubernetes asks the cloud plugins in the vault which clusters they can see. You pick clusters; one approval allows their addresses. kubectl on the Mac then uses a stand-in kubeconfig.">
  <g class="box on" id="k8s"><rect x="250" y="70" width="170" height="90" rx="12"/></g>
  <text x="335" y="106" text-anchor="middle" class="label">Kubernetes</text>
  <text x="335" y="128" text-anchor="middle" class="tiny" id="k-s">Add clusters</text>
  <g class="box ghost" id="az"><rect x="14" y="20" width="150" height="54" rx="10"/></g>
  <text x="89" y="52" text-anchor="middle" class="sub">Azure CLI · 2</text>
  <g class="box ghost" id="do"><rect x="14" y="88" width="150" height="54" rx="10"/></g>
  <text x="89" y="120" text-anchor="middle" class="sub">DigitalOcean · 1</text>
  <g class="box ghost" id="li"><rect x="14" y="156" width="150" height="54" rx="10"/></g>
  <text x="89" y="188" text-anchor="middle" class="sub">Linode · 1</text>
  <path class="wire" id="wa" d="M164 47 L250 100"/>
  <path class="wire" id="wd" d="M164 115 L250 115"/>
  <path class="wire" id="wl" d="M164 183 L250 130"/>
  <path class="wire" id="wm" d="M420 115 L500 115"/>
  <g class="box ghost" id="mac"><rect x="500" y="60" width="206" height="110" rx="12"/></g>
  <text x="603" y="92" text-anchor="middle" class="label">your Mac</text>
  <text x="603" y="114" text-anchor="middle" class="tiny">~/.cv/exports/kubernetes/</text>
  <text x="603" y="130" text-anchor="middle" class="tiny">kube/work.config</text>
  <text x="603" y="154" text-anchor="middle" class="phase" id="phase"></text>
</svg>`

const beats: Beat[] = [
  { say: 'Add clusters asks every plugin in the vault that lists clusters.', draw: (s) => {
      on(s, '#wa', '#wd', '#wl'); cls(s, '#az, #do, #li', 'on', 'ghost'); text(s, '#k-s', 'asking the plugins…')
    }, hold: 2200 },
  { say: 'You pick clusters. One approval allows all of their addresses, and says who listed them.', draw: (s) => {
      text(s, '#k-s', '2 clusters added'); cls(s, '#do, #li', 'ghost', 'on')
    }, hold: 2400 },
  { say: 'kubectl on your Mac uses the stand-in kubeconfig. Copy the Try it line from the tab.', cmd: 'kubectl --kubeconfig ~/.cv/exports/kubernetes/kube/work.config --context work/aks-prod get namespaces', draw: (s) => {
      on(s, '#wm'); cls(s, '#mac', 'on', 'ghost')
    }, out: ['NAME              STATUS   AGE', 'default           Active   41d', 'payments          Active   9d'], hold: 2400 },
  { say: 'Inside the vault shell, kubectl and k9s already know every cluster.', cmd: 'kubectl config get-contexts -o name', admin: true, out: ['work/aks-prod', 'work/aks-staging'], hold: 2600 },
]

export const kubernetes: Lesson = {
  id: 'use/kubernetes',
  title: 'Kubernetes',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Use · Plugins</span>
      <h1><span class="grad">Kubernetes</span> clusters</h1>
      <p class="lead">The Kubernetes plugin keeps your kubeconfigs in the vault and gives <code>kubectl</code> on your Mac
      a stand-in. Clusters come from the cloud plugins in the same vault, or from a kubeconfig you import.</p>

      <h2 id="add"><span class="step">1</span>Add clusters</h2>
      <p>Sign in to a cloud plugin first (Azure CLI, DigitalOcean or Linode). Then, on the Kubernetes tab, press
      <b>Add clusters</b>. Already have a kubeconfig file? <b>Import kubeconfig</b> instead.</p>
      ${shot('k8s-add.png', 'Add clusters to prod: source chips for each plugin, a table of clusters with Where and Version, and Add selected with Touch ID.', 'Clusters listed by the plugins in the vault.')}

      ${labHTML('lab-k8s', 'From the cloud plugins to kubectl', svg, beats)}

      <div class="callout ok"><strong class="t">What just happened</strong>
      <p>Kubernetes asked the cloud plugins over the vault’s own integration, so no cloud login ever left the vault. The
      prompt and the Rules tab record which plugin listed each cluster.</p></div>

      <h2 id="mac"><span class="step">2</span>kubectl on your Mac</h2>
      ${shot('k8s.png', 'The Kubernetes tab: status Ready with kubectl and one cluster, a Try it line with a kubectl command, the kubeconfig paths, switches for the shared kubeconfig, and k9s.', 'The <b>Try it</b> and <b>Kubeconfig</b> lines have Copy buttons. (Paths here are from the test setup; yours start with ~/.cv/exports.)')}
      <p>Use the <b>Kubeconfig</b> path with <code>--kubeconfig</code> or <code>KUBECONFIG</code>. Each cluster is a
      context named <code>vault/cluster</code>. While the vault is locked, kubectl gets “connection refused”.</p>
      <div class="table"><table>
        <tr><th>Switch on the Use tab</th><th>What it does</th></tr>
        <tr><td>List <i>vault</i> in the shared kubeconfig while unlocked</td><td>One <b>Shared kubeconfig</b> file has the clusters of every open vault, and drops them when a vault locks. On at first</td></tr>
        <tr><td>kubectl on this Mac uses the shared kubeconfig</td><td>Plain <code>kubectl</code> uses that file. Turning it on asks for your approval. Your own <code>~/.kube/config</code> is set aside, and comes back unchanged when you turn it off. A <code>KUBECONFIG</code> set in your shell still wins</td></tr>
      </table></div>

      <div class="callout warn"><strong class="t">Removing a cluster</strong>
      <p>Removing a cluster also removes the vault’s permission to reach its address, unless another cluster still uses
      it. Adding it back asks for your approval again.</p></div>

      <h2 id="k9s"><span class="step">3</span>In the vault shell</h2>
      <p>With <a href="#/use/shell">shells</a> on, <code>kubectl</code> works with no setup: the vault keeps a merged
      <code>~/.kube/config</code>. <b>Add k9s</b> on the tab for a terminal UI there.</p>

      <p>Next: signing in to the cloud plugins.</p>`
    return runLab(root, 'lab-k8s', beats)
  },
}
