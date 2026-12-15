// First-person is a presentation choice, independent of the story and saved pose.
// game.js still owns movement, collision, horizontal drag and the chase camera.
const LIMIT_DOWN = -1.20, LIMIT_UP = 1.12;
const clampPitch = angle => Math.max(LIMIT_DOWN, Math.min(LIMIT_UP, angle));

export function createViewpoint({camera, actor, body, button}) {
  const chaseFov = camera.fov, chaseOrder = camera.rotation.order;
  let active = false, pitch = -.09;

  function label() {
    if (!button) return;
    const next = active ? '第三人称' : '第一人称';
    button.textContent = next;
    button.title = '切换到' + next + ' (V)';
    button.setAttribute('aria-label', '切换到' + next);
  }
  label();

  function toggle() {
    active = !active;
    // The backpack, cap, face and winter layers share one root. Keep the
    // bicycle sibling and the separate contact shadow in the world.
    body.visible = !active;
    camera.fov = active ? 74 : chaseFov;
    camera.updateProjectionMatrix();
    if (!active) camera.rotation.reorder(chaseOrder);
    label();
    return active;
  }

  function drag(dy) {
    if (!active) return false;
    // Screen Y grows downwards. Never feed these radians to chase height.
    pitch = clampPitch(pitch - dy * .0048);
    return true;
  }

  function update({x,z,yaw,ride}) {
    if (!active) return false;
    // Stay inside the player collision pad, without a chase boom, positional
    // lag or head bob. In the saddle, frame the real chrome bar and bell.
    const seat = ride ? .13 : 0;
    if (ride) actor.rotation.y = -yaw;
    camera.position.set(x - Math.sin(yaw)*seat, ride ? 1.64 : 1.61,
                        z + Math.cos(yaw)*seat);
    // Three cameras face -Z. Positive street yaw is clockwise towards +X.
    camera.rotation.set(clampPitch(pitch - (ride ? .105 : 0)), -yaw, 0, 'YXZ');
    return true;
  }

  return {toggle, drag, update, get active(){return active;}};
}
