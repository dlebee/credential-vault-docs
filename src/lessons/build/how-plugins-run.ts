import type { Lesson } from '../types.ts'
import diagram from '../../diagrams/how-plugins-run.svg?raw'

export const howPluginsRun: Lesson = {
  id: 'build/how-plugins-run',
  title: 'How plugins run',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Build plugins · Start</span>
      <h1>How plugins run</h1>
      <p class="lead">A plugin has two halves. <code>plugin.wasm</code> runs on the Mac, inside the app, and draws the tab.
      The daemon runs in the vault, next to the real logins, and does the work.</p>

      <figure class="diagram" tabindex="0" role="group" aria-label="Diagram: how plugins run">${diagram}</figure>

      <h2 id="gate">The unlock gate</h2>
      <p>A vault runs only after someone approves it with one of their <a href="#/use/unlock-methods">unlock methods</a>, such as
      Touch ID. Until then its VM is off, its disk stays encrypted, and its channels refuse every connection. The approval releases
      the disk key, the VM starts, and your daemon starts with it. When the unlock time is up, the vault locks and the VM shuts
      down.</p>
      <p>So your daemon runs only while its vault is unlocked. It has to cope with being stopped at any time.</p>

      <h2 id="where">Where each part lives</h2>
      <div class="table"><table>
        <thead><tr><th>Part</th><th>Runs in</th><th>What it can reach</th></tr></thead>
        <tbody>
          <tr><td><code>plugin.wasm</code></td><td>The app’s own process on the Mac, in a WebAssembly sandbox</td><td>Only the app, through one function named <code>cv</code>. It has no files and no network.</td></tr>
          <tr><td>Daemon</td><td>The vault, as a Linux program</td><td>The real tools and logins on the vault’s encrypted disk, and the hosts in the vault’s rules</td></tr>
          <tr><td>Agent</td><td>The vault. It is part of the app, not of your plugin.</td><td>Starts your daemons, restarts one that exits, and connects them to the app</td></tr>
        </tbody>
      </table></div>
      <p>The picture shows two vaults. Vault 1 has plugins A and B, and vault 2 has plugin C. Every plugin has its own sandbox,
      channels and daemon. Every vault is its own VM, with its own agent, rules and encrypted disk, and unlocks on its own. The app’s
      engine and egress proxy serve them all.</p>
      <p>Plugins in the same vault share its disk, and their daemons are not walled off from each other: A could read B’s logins,
      but not C’s. Use separate vaults for logins that must stay apart.</p>
      <p>A vault has no network card. Everything between it and the Mac crosses vsock, a direct link between a Mac and its VM.</p>

      <h2 id="control"><span class="step">1</span>Control</h2>
      <p>When someone clicks in your tab, the app calls <code>ui</code> in <code>plugin.wasm</code>, which returns the next
      view for the app to draw. To get something done in the vault, <code>plugin.wasm</code> makes a <code>daemon</code> call through
      <code>cv</code>. The engine passes it to the agent, which writes it to your daemon’s control socket. The messages are
      JSON-RPC; the <a href="#/build/protocol">protocol reference</a> lists them all.</p>
      <p>For slow work, the daemon answers at once and sends a notification when it is done.</p>

      <h2 id="tools"><span class="step">2</span>Tool traffic</h2>
      <p>A channel is a port on <code>127.0.0.1</code> or a Unix socket that the app opens on the Mac for your daemon. The
      user’s own tools connect to it, and the bytes are piped straight to your daemon. They never pass through
      <code>plugin.wasm</code>. Your daemon adds the real login.</p>
      <p>Tools find the channel through stand-in files, such as a kubeconfig, which your plugin exports and which hold no real
      login. You declare channels and exports in the <a href="#/build/manifest">manifest</a>.</p>

      <h2 id="internet"><span class="step">3</span>Internet</h2>
      <p>Each daemon gets an <code>HTTPS_PROXY</code> address, its only way out. The agent relays it to the app’s egress
      proxy on the Mac, which refuses any host that is not in the vault’s rules. The proxy checks the host name and does not
      decrypt the traffic.</p>

      <h2 id="lock">When the vault locks</h2>
      <p>The app calls <code>stop</code> in <code>plugin.wasm</code>, cuts the open channels, and shuts the VM down with your
      daemon in it. The channel’s address stays the same, so the user’s tools work again after the next unlock.</p>

      <p>Next: <a href="#/build/tutorial">write your first plugin</a>.</p>`
  },
}
