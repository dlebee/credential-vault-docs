import type { Lesson } from '../types.ts'
import { labHTML, runLab, on, cls, text, type Beat } from '../../ui/lab.ts'
import { shot } from '../../ui/shot.ts'

const svg = `<svg class="viz" viewBox="0 0 720 230" role="img" aria-label="The New vault dialog: typing the name Work vault fills the key work-vault. Create with Touch ID asks for a touch, then the vault exists, locked. Unlock with Touch ID opens it for 15 minutes.">
  <g class="box on" id="dlg"><rect x="14" y="20" width="330" height="190" rx="12"/></g>
  <text x="34" y="48" class="label">New vault</text>
  <text x="34" y="74" class="tiny">Name</text>
  <g class="box" id="name"><rect x="34" y="80" width="290" height="28" rx="7"/></g>
  <text x="44" y="99" class="sub" id="name-t"></text>
  <text x="34" y="126" class="tiny">Key</text>
  <g class="box" id="key"><rect x="34" y="132" width="290" height="28" rx="7"/></g>
  <text x="44" y="151" class="sub" id="key-t"></text>
  <g class="box ghost" id="create"><rect x="174" y="172" width="150" height="26" rx="7"/></g>
  <text x="249" y="189" text-anchor="middle" class="tiny">Create with Touch ID</text>
  <path class="wire" id="w1" d="M344 115 L420 115"/>
  <g class="box ghost" id="touch"><rect x="420" y="80" width="90" height="70" rx="35"/></g>
  <text x="465" y="112" text-anchor="middle" class="label">◉</text>
  <text x="465" y="134" text-anchor="middle" class="tiny">Touch ID</text>
  <path class="wire" id="w2" d="M510 115 L560 115"/>
  <g class="box ghost" id="vault"><rect x="560" y="50" width="146" height="130" rx="14"/></g>
  <text x="633" y="84" text-anchor="middle" class="label hide" id="v-name">work-vault</text>
  <text x="633" y="104" text-anchor="middle" class="sub hide" id="v-kind">2 GB · 2 CPUs</text>
  <text x="633" y="150" text-anchor="middle" class="phase" id="phase"></text>
</svg>`

const beats: Beat[] = [
  { say: 'Type a name. The key follows it: lowercase, spaces become dashes.', draw: (s) => {
      on(s, '#name', '#key'); text(s, '#name-t', 'Work vault'); text(s, '#key-t', 'work-vault')
    }, hold: 2200 },
  { say: 'Create with Touch ID. The prompt says what it is for: Create vault work-vault.', draw: (s) => {
      cls(s, '#create', 'on', 'ghost'); on(s, '#w1'); cls(s, '#touch', 'warn', 'ghost')
    }, hold: 2000 },
  { say: 'The vault exists, locked: an encrypted disk, nothing running.', draw: (s) => {
      cls(s, '#touch', 'on', 'warn'); on(s, '#w2'); cls(s, '#vault', 'bad', 'ghost')
      cls(s, '#v-name, #v-kind', '', 'hide'); text(s, '#phase', 'locked')
    }, hold: 2000 },
  { say: 'Unlock with Touch ID starts it for its window: 15 minutes unless you change it.', draw: (s) => {
      cls(s, '#vault', 'on', 'bad'); text(s, '#phase', 'open · 15:00 left')
    }, hold: 2600 },
]

export const firstVault: Lesson = {
  id: 'use/first-vault',
  title: 'Your first vault',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Use · Start</span>
      <h1>Your first <span class="grad">vault</span></h1>
      <p class="lead">A <strong>vault</strong> holds the logins for one part of your work: one for your job, one for a
      side project. Each has its own encrypted disk, plugins and rules, and opens on its own.</p>
      <p><span class="who">done by <b>you</b> · two approvals</span></p>

      <h2 id="create"><span class="step">1</span>Create it</h2>
      <p>After setup, press <b>Open Vaults</b>, then <b>Create your first vault</b> (or <b>+ New vault</b>). The dialog has
      two fields. <b>Name</b> is what the app shows. <b>Key</b> is fixed for life: files, exports and <code>cv</code>
      commands use it. It starts with a letter and has lowercase letters, numbers and hyphens.</p>
      ${shot('new-vault.png', 'The New vault dialog with Name and Key both set to work, and the Create with Touch ID button.', 'The <b>New vault</b> dialog.')}

      ${labHTML('lab-vault', 'From a name to an open vault', svg, beats)}

      <div class="callout ok"><strong class="t">What just happened</strong>
      <p>The app made the vault’s disk and sealed its key so only your unlock methods (or your recovery code) can open
      it. Then one touch started it. Nothing is in it yet: plugins come next.</p></div>

      <h2 id="settings"><span class="step">2</span>Its settings</h2>
      <p>A new vault opens for 15 minutes, with 2 GB of memory and 2 CPUs. Change these on the vault’s <b>Settings</b>
      tab:</p>
      <div class="table"><table>
        <tr><th>Setting</th><th>Choices</th><th>Asks for approval?</th></tr>
        <tr><td>Unlock for</td><td>1, 2, 3, 4, 5, 7, 10, 15, 20, 25 or 30 minutes, 1 hour, 1 hour 30, 2 hours</td><td>Yes</td></tr>
        <tr><td>Memory, CPUs</td><td>1, 2 or 4 GB · 1, 2 or 4 CPUs, from the next unlock</td><td>No</td></tr>
        <tr><td>Shells</td><td>A terminal inside the vault, with every plugin’s tools. Off at first</td><td>To turn on</td></tr>
        <tr><td>Display name</td><td>Any name; the key never changes</td><td>No</td></tr>
      </table></div>
      ${shot('vault-settings.png', 'A vault Settings tab with display name, Unlock for, Memory, CPUs, Shells and Destroy.', 'A vault’s <b>Settings</b> tab.')}

      <div class="callout warn"><strong class="t">Short is safer</strong>
      <p>The window is how long your logins are usable after one unlock. Pick the shortest that doesn’t get in your way;
      <b>Keep open</b> adds more when you need it. Settings → General → <i>Longest a vault may stay open</i> caps every
      vault (8 hours at first).</p></div>

      <p>Next: what happens while it’s open, and how it locks.</p>`
    return runLab(root, 'lab-vault', beats)
  },
}
