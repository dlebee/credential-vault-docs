import type { Lesson } from '../types.ts'
import { labHTML, runLab, on, off, cls, text, type Beat } from '../../ui/lab.ts'

const svg = `<svg class="viz" viewBox="0 0 720 240" role="img" aria-label="kubectl on your Mac reads a stand-in kubeconfig that points at a local channel. While the vault is locked the channel refuses. After you unlock it, the vault opens and the request reaches the cluster with the real credentials, which stay inside the vault.">
  <g class="box on" id="mac"><rect x="14" y="70" width="150" height="90" rx="12"/></g>
  <text x="89" y="104" text-anchor="middle" class="label">your Mac</text>
  <text x="89" y="124" text-anchor="middle" class="sub">kubectl · git · gh</text>
  <text x="89" y="144" text-anchor="middle" class="tiny">stand-ins, no secrets</text>
  <path class="wire" id="w1" d="M164 115 L250 115"/>
  <g class="box" id="chan"><rect x="250" y="88" width="110" height="54" rx="10"/></g>
  <text x="305" y="112" text-anchor="middle" class="sub">channel</text>
  <text x="305" y="130" text-anchor="middle" class="tiny">127.0.0.1</text>
  <path class="wire" id="w2" d="M360 115 L420 115"/>
  <g class="box bad" id="vault"><rect x="420" y="30" width="170" height="170" rx="14"/></g>
  <text x="505" y="56" text-anchor="middle" class="label">vault work</text>
  <text x="505" y="76" text-anchor="middle" class="sub">a small Linux VM</text>
  <text x="505" y="112" text-anchor="middle" class="tiny">kubeconfig · az · gh token</text>
  <text x="505" y="128" text-anchor="middle" class="tiny">encrypted disk</text>
  <text x="505" y="176" text-anchor="middle" class="phase" id="phase">locked</text>
  <path class="wire" id="w3" d="M590 115 L630 115"/>
  <g class="box ghost" id="cloud"><rect x="630" y="80" width="80" height="70" rx="10"/></g>
  <text x="670" y="112" text-anchor="middle" class="label">cluster</text>
  <text x="670" y="130" text-anchor="middle" class="tiny">AKS, DOKS…</text>
</svg>`

const beats: Beat[] = [
  {
    say: 'kubectl on your Mac reads a kubeconfig with no token in it. Its server is a local channel.',
    cmd: 'kubectl get namespaces',
    draw: (s) => on(s, '#w1', '#chan'),
    out: ['err:The connection to the server 127.0.0.1:52817 was refused - did you specify the right host or port?'],
    hold: 2200,
  },
  {
    say: 'The vault is locked, so the channel refuses. Nothing on the Mac can reach the real login.',
    draw: (s) => off(s, '#w1'),
    hold: 1800,
  },
  {
    say: 'You unlock it, with Touch ID for example. The vault starts, for the time you chose.',
    draw: (s) => {
      cls(s, '#vault', 'on', 'bad')
      text(s, '#phase', 'open · 15:00 left')
    },
    hold: 1800,
  },
  {
    say: 'The same command now goes through the vault, which adds the real credentials.',
    cmd: 'kubectl get namespaces',
    draw: (s) => {
      on(s, '#w1', '#chan', '#w2', '#w3')
      cls(s, '#cloud', 'on', 'ghost')
    },
    out: ['NAME              STATUS   AGE', 'default           Active   12d', 'kube-system       Active   12d'],
    hold: 2600,
  },
  {
    say: 'When the time is up, the vault locks again by itself.',
    draw: (s) => {
      off(s, '#w1', '#chan', '#w2', '#w3')
      cls(s, '#cloud', 'ghost', 'on')
      cls(s, '#vault', 'bad', 'on')
      text(s, '#phase', 'locked')
    },
    hold: 2400,
  },
]

export const what: Lesson = {
  id: 'security/how-it-works',
  title: 'How it works',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Security · Start here</span>
      <h1>Your logins, <span class="grad">sealed</span></h1>
      <p class="lead">Cloud CLIs, kubectl and git keep their logins in files in your home folder, where any program running
      as you can read them. Credential Vault moves those logins into <strong>vaults</strong>: small encrypted Linux VMs on
      your Mac that open only with one of your <a href="#/use/unlock-methods">unlock methods</a>.</p>

      <h2 id="idea"><span class="step">1</span>The idea</h2>
      <div class="cards">
        <div class="card"><span class="tag">Vault</span><h4>A locked VM</h4><p>Its own encrypted disk, tools and sign-ins. Closed until you unlock it, then open for a few minutes.</p></div>
        <div class="card"><span class="tag">Plugin</span><h4>One tool each</h4><p>GitHub CLI, Git, Kubernetes, Azure CLI, DigitalOcean, Linode. You add the ones you use.</p></div>
        <div class="card"><span class="tag">Stand-in</span><h4>Your usual commands</h4><p>On the Mac, gh, git and kubectl keep working as before. They hold no secret: the vault adds it.</p></div>
      </div>

      ${labHTML('lab-what', 'kubectl through a vault', svg, beats)}

      <div class="callout ok"><strong class="t">What just happened</strong>
      <p>The kubeconfig on your Mac never held a token. While the vault was locked, there was nothing to steal and nothing
      to reach. You opened it for a set time, and then it locked again.</p></div>

      <h2 id="parts"><span class="step">2</span>What you will do</h2>
      <p>Install the app, back up your recovery code, choose how to unlock, make a vault, and add the plugins you need. Every step asks for
      your approval when it opens something, and every step lands in the vault’s audit log.</p>

      <div class="callout warn"><strong class="t">Early software</strong>
      <p>Credential Vault is new. It has not had an outside security review yet. Try it, but keep a way
      back to your logins.</p></div>

      <p>New here? <a href="#/use/install">Install the app</a>, then back up your recovery code.</p>`
    return runLab(root, 'lab-what', beats)
  },
}
