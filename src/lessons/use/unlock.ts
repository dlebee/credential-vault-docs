import type { Lesson } from '../types.ts'
import { labHTML, runLab, cls, text, type Beat } from '../../ui/lab.ts'
import { shot } from '../../ui/shot.ts'

const svg = `<svg class="viz" viewBox="0 0 720 230" role="img" aria-label="The buddy shows vault work with its time left. When it nears the end, the dial turns amber and a bubble offers Keep open. Keep open asks Touch ID and restarts the window; otherwise the vault locks and its plugins stop.">
  <g class="box on" id="buddy"><rect x="40" y="20" width="96" height="190" rx="48"/></g>
  <text x="88" y="56" text-anchor="middle" class="sub">work</text>
  <g class="box on" id="dial"><rect x="58" y="70" width="60" height="60" rx="30"/></g>
  <text x="88" y="106" text-anchor="middle" class="tiny" id="dial-t">Lock</text>
  <text x="88" y="152" text-anchor="middle" class="phase" id="left">14:59</text>
  <text x="88" y="190" text-anchor="middle" class="tiny">⚿ Lock all</text>
  <g class="box ghost" id="bubble"><rect x="160" y="60" width="200" height="74" rx="12"/></g>
  <text x="176" y="88" class="label hide" id="b1">work locks in 2:00</text>
  <g class="box hide" id="keep"><rect x="176" y="98" width="110" height="26" rx="7"/></g>
  <text x="231" y="115" text-anchor="middle" class="tiny hide" id="b2">Keep open</text>
  <g class="box ghost" id="vm"><rect x="430" y="40" width="270" height="150" rx="14"/></g>
  <text x="565" y="72" text-anchor="middle" class="label">vault work</text>
  <text x="565" y="100" text-anchor="middle" class="sub" id="vm-1">plugins running</text>
  <text x="565" y="120" text-anchor="middle" class="sub" id="vm-2">channels open</text>
  <text x="565" y="166" text-anchor="middle" class="phase" id="phase">open</text>
</svg>`

const beats: Beat[] = [
  { say: 'While a vault is open, its plugins run and tools on your Mac can reach it.', draw: (s) => cls(s, '#vm', 'on', 'ghost'), hold: 2000 },
  { say: 'Near the end, the dial turns amber and a bubble pops out beside the buddy.', draw: (s) => {
      cls(s, '#dial', 'warn', 'on'); text(s, '#left', '2:00'); text(s, '#dial-t', '+  Lock')
      cls(s, '#bubble', 'warn', 'ghost'); cls(s, '#b1, #keep, #b2', '', 'hide')
    }, hold: 2400 },
  { say: 'Keep open asks Touch ID and gives the vault a whole new window.', draw: (s) => {
      cls(s, '#dial', 'on', 'warn'); text(s, '#left', '14:59'); text(s, '#dial-t', 'Lock')
      cls(s, '#bubble', 'ghost', 'warn'); cls(s, '#b1, #keep, #b2', 'hide')
    }, hold: 2200 },
  { say: 'Let it run out, or press Lock: no approval needed to lock. Everything stops.', draw: (s) => {
      cls(s, '#vm', 'bad', 'on'); text(s, '#vm-1', 'plugins stopped'); text(s, '#vm-2', 'channels refuse')
      text(s, '#phase', 'locked'); text(s, '#left', 'locked'); text(s, '#dial-t', 'Unlock'); cls(s, '#dial', '', 'on')
    }, hold: 2600 },
]

export const unlock: Lesson = {
  id: 'use/unlock',
  title: 'Unlock, lock and the buddy',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Use · Start</span>
      <h1>Unlock, lock, and the <span class="grad">buddy</span></h1>
      <p class="lead">A vault is open only for its window. The app shows the time left in three places, warns you before
      it ends, and locks every vault when your Mac sleeps.</p>

      <h2 id="unlock"><span class="step">1</span>Unlock</h2>
      <p>A locked vault shows one big button: <b>Unlock with Touch ID</b>, or your own
      <a href="#/use/unlock-methods">default method</a>. With more than one method, <b>Use another method</b> sits below it.
      You can also unlock from
      <b>All vaults</b>, the buddy, or the menu bar. The vault’s status then reads <i>open · 14:59 left</i>.</p>
      ${shot('vault-locked.png', 'A locked vault named work: a large fingerprint button labelled Unlock with Touch ID, and the text work is locked.', 'A locked vault. Its plugins, tools and rules are sealed until you unlock it.')}

      <h2 id="buddy"><span class="step">2</span>The buddy</h2>
      <p>The <strong>buddy</strong> floats above your other apps. Each vault is a lock that drains like water as its time runs out: press inside to <b>Unlock</b> or <b>Lock</b>, and the key at the bottom locks every vault. Drag it anywhere;
      right-click hides it; the icon on top opens the app.</p>
      <div style="display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap">
        ${shot('buddy.png', 'The buddy: a tall pill with a lock for each vault. The lock for prod is open and drains like water, now yellow with 8:00 left; the one for staging is closed and grey. A key button is below.', 'Two vaults: <b>prod</b> open, <b>staging</b> locked.', 90)}
        ${shot('buddy-reminder.png', 'The buddy with a bubble: prod locks in 2:00, and a Keep open button.', 'Two minutes before it locks. Keep open asks for your approval.', 280, false)}
      </div>

      ${labHTML('lab-unlock', 'Keep open, or let it lock', svg, beats)}

      <div class="callout ok"><strong class="t">What just happened</strong>
      <p>Opening needs your approval; closing never does. When a vault locks, its plugins stop, its channels refuse
      connections and its VM stops. The files on your Mac stay, but they point at ports that now refuse.</p></div>

      <h2 id="settings"><span class="step">3</span>Make it yours</h2>
      <div class="table"><table>
        <tr><th>Where</th><th>Setting</th></tr>
        <tr><td>Settings → Vault buddy</td><td>Show the buddy: always, only while a vault is open, or never · Remind me 2 or 5 minutes before, or not at all</td></tr>
        <tr><td>Settings → General</td><td>Lock every vault when the Mac sleeps (and when the screen locks) · Longest a vault may stay open · Menu bar icon</td></tr>
      </table></div>

      <div class="callout warn"><strong class="t">An AI app asking to unlock</strong>
      <p>A paired AI app can ask to open a vault. You still decide: the prompt shows the app’s name and its reason. See
      <a href="#/use/ai">AI tools</a>.</p></div>

      <p>Your vault is empty so far. Next, add a plugin.</p>`
    return runLab(root, 'lab-unlock', beats)
  },
}
