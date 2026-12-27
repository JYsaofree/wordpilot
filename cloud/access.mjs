import { projectUrl, publishableKey } from './project.mjs'

export const isName = (x) => /^[a-z][a-z0-9_]{1,23}$/i.test(x)
const messages = {
  form: '请检查用户名、密码和恢复码格式。',
  invalid: '信息不匹配，请检查用户名和恢复码或当前密码。',
  unavailable: '该用户名或其大小写变体已被使用。请换个用户名或直接登录。',
  slow: '操作太频繁，请等一分钟再试。',
  full: '注册名额已满。你仍可以登录原账号或以游客身份学习。',
  rotated: '恢复码已更新，密码还没有改好。请用刚保存的新恢复码重试。',
  code_incomplete: '恢复码未保存成功。请用密码登录后，选择「设置恢复码」。',
  closed: '注册还没有开放。可以先以游客身份学习。',
  unready: '服务暂不可用。若刚刚提交过注册，请先尝试登录。恢复时请保留新旧两份恢复码。',
}
export function validatePassword(password, confirm) {
  if (
    password.trim().length < 10 ||
    [...password].length < 10 ||
    new TextEncoder().encode(password).length > 72
  )
    return '密码至少 10 个字符，最长 72 个英文字符或 24 个汉字。'
  if (password !== confirm) return '两次输入的密码不同，请再确认一次。'
}
export async function capacity() {
  const r = await fetch(projectUrl + '/rest/v1/rpc/yaji_capacity', {
    method: 'POST',
    body: '{}',
    headers: { apikey: publishableKey, 'Content-Type': 'application/json' },
    credentials: 'omit',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(18000),
  })
  if (!r.ok) throw Error()
  const { total, remaining } = await r.json()
  if (total !== 20 || !Number.isInteger(remaining) || remaining < 0 || remaining > total)
    throw Error()
  return { total, remaining }
}
function newKey() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('')
}
async function send(data) {
  const r = await fetch(projectUrl + '/functions/v1/yaji-access', {
    method: 'POST',
    body: JSON.stringify(data),
    headers: { apikey: publishableKey, 'Content-Type': 'application/json' },
    credentials: 'omit',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(18000),
  })
  const { result } = await r.json()
  if (r.ok && result === 'ok') return ''
  return Object.hasOwn(messages, result) ? messages[result] : messages.unready
}
export function accountForms({
  render,
  transition = (draw) => draw(),
  dismiss = (dialog) => dialog.close(),
  open,
  esc,
  banner,
  auth,
  flush,
  back,
  notify,
  busy,
  setBusy,
}) {
  const input = (text, name, type, autocomplete, placeholder = '', options = '') =>
    '<label>' +
    text +
    '<input name="' +
    name +
    '" type="' +
    type +
    '" required autocomplete="' +
    autocomplete +
    '" placeholder="' +
    placeholder +
    '" ' +
    options +
    '></label>'
  const password = (text = '密码', name = 'password', mode = 'current-password') =>
    input(
      text,
      name,
      'password',
      mode,
      mode === 'new-password' ? '至少 10 个字符' : '',
      'maxlength="128"',
    )
  const nameField = (login) =>
    input(
      '用户名（区分大小写）',
      'username',
      'text',
      'username',
      login ? '请输入用户名' : '2–24 位，字母开头，可含数字和下划线',
      'autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="24"',
    )
  const link = (act, title) =>
    '<button type="button" class="link" data-form="' + act + '">' + title + '</button>'
  function mount(mode = 'login', account = '', readyMessage = '') {
    const login = mode === 'login',
      join = mode === 'join',
      recover = mode === 'recover',
      change = mode === 'change',
      rotate = mode === 'rotate'
    const codeMode = join || recover || rotate
    const code = codeMode ? newKey() : ''
    const name = account
    const copy = code
      .match(/.{1,4}/g)
      ?.join('-')
      .toUpperCase()
    const [title, explain, submit] = {
      login: ['换台设备，接着学', '登录后可同步学习进度。', '登录'],
      join: ['把学习进度带在身边', '设置用户名和密码，再保存恢复码。', '创建账号'],
      recover: [
        '找回账号',
        '输入用户名和上次保存的恢复码。请先保存下方的新码，再重置密码。',
        '重置密码',
      ],
      change: ['修改密码', '请使用独立密码。修改密码不会清除学习进度。', '保存新密码'],
      rotate: [
        '设置恢复码',
        '输入当前密码以确认身份。如已有恢复码，保存后旧码将失效。',
        '启用新恢复码',
      ],
    }[mode]
    render(
      (join || login
        ? '<div class="accessTabs"><button type="button" data-form="login" aria-pressed="' +
          login +
          '">登录</button><button type="button" data-form="join" aria-pressed="' +
          join +
          '">注册</button></div>'
        : '') +
        (recover ? '<div class="accessBack">' + link('login', '返回登录') + '</div>' : '') +
        banner(title, explain) +
        (login || join
          ? '<small class="deviceNotice">登录状态和学习记录会保存在这台设备上。共用设备建议使用游客模式。</small>'
          : '') +
        (join ? '<div class="seatLine" aria-live="polite">正在检查注册状态…</div>' : '') +
        '<form class="accessForm" id="' +
        (login ? 'yajiLogin' : 'yajiAccess') +
        '" method="post">' +
        (login || join || recover ? nameField(login || recover) : '') +
        (recover
          ? input(
              '原恢复码',
              'previous',
              'text',
              'off',
              '输入 32 位恢复码',
              'autocapitalize="characters" spellcheck="false" maxlength="64"',
            )
          : '') +
        (change ? password('当前密码', 'current') : '') +
        (login
          ? password()
          : rotate
            ? password('当前密码')
            : password(change || recover ? '新密码' : '设置密码', 'password', 'new-password') +
              password('再次确认密码', 'repeat', 'new-password')) +
        (codeMode
          ? '<section class="keyBlock"><div><b>' +
            (join ? '个人恢复码' : '新恢复码') +
            '</b>' +
            link('copy', '复制') +
            '</div><code>' +
            copy +
            '</code><small>只显示这一次。请单独保存，丢失密码时凭它找回账号。</small><label class="agree"><input type="checkbox" name="saved" required>我已保存恢复码</label></section>'
          : '') +
        '<div class="formHint" role="alert"></div><button class="primary wide" type="submit" ' +
        (join ? 'disabled' : '') +
        '>' +
        submit +
        '</button></form>' +
        (recover ? '' : '<div class="accessLinks">' +
        (login
          ? link('recover', '忘记密码') + link('guest', '继续使用游客模式')
          : link(change || rotate ? 'back' : 'login', change || rotate ? '返回账号' : '返回登录') +
            (join ? link('guest', '继续使用游客模式') : '')) +
        '</div>'),
    )
    const root = open(),
      form = root.querySelector('form'),
      fields = form.elements
    const notice = (msg, ok = false) => {
      const h = form.querySelector('.formHint')
      h.textContent = msg
      h.classList.toggle('ok', ok)
      if (msg && !ok && form.isConnected) h.scrollIntoView({ block: 'nearest' })
    }
    if (fields.username) fields.username.value = name
    if (readyMessage) notice(readyMessage, true)
    const submitEl = form.querySelector('[type=submit]')
    let available = !join
    if (join) {
      const line = root.querySelector('.seatLine')
      // Retry only the read. Keep the same inputs and recovery code. Never replay signup.
      async function checkCapacity() {
        submitEl.disabled = true
        submitEl.onclick = null
        submitEl.textContent = '正在检查…'
        line.textContent = '正在检查注册状态…'
        try {
          const { remaining } = await capacity()
          if (!form.isConnected || !root.closest('dialog[open]')) return
          available = remaining > 0
          line.textContent = available ? '' : messages.full
          submitEl.textContent = submit
          submitEl.disabled = !available
          form.hidden = !available
        } catch {
          if (!form.isConnected || !root.closest('dialog[open]')) return
          line.textContent = navigator.onLine ? '连接超时或中断，请重试。' : '当前离线，请联网后重试。'
          const retry = document.createElement('button')
          retry.className = 'link'
          retry.type = 'button'
          retry.textContent = '重试'
          retry.onclick = checkCapacity
          line.append(retry)
          // The registration form can extend beyond a phone screen.
          submitEl.disabled = false
          submitEl.textContent = '重新检查注册状态'
          submitEl.onclick = (event) => {
            event.preventDefault()
            checkCapacity()
          }
        }
      }
      checkCapacity()
    }
    for (const el of root.querySelectorAll('[data-form]'))
      el.onclick = async () => {
        if (busy()) return
        const key = el.dataset.form
        if (key === 'copy') {
          try {
            await navigator.clipboard.writeText(copy)
            el.textContent = '已复制'
          } catch {
            const range = document.createRange()
            range.selectNodeContents(root.querySelector('code'))
            getSelection().removeAllRanges()
            getSelection().addRange(range)
            el.textContent = '请手动复制'
          }
          return
        }
        if (key === 'guest') return dismiss(root.closest('dialog'))
        if (key === 'back') return transition(back)
        if (key === mode) return
        const value = fields.username?.value.trim() || ''
        transition(() => mount(key, key === 'join' ? '' : value))
      }
    form.onsubmit = async (e) => {
      e.preventDefault()
      if (busy() || !available) return
      const id = (fields.username?.value || name).trim()
      if (!navigator.onLine) return notice('当前离线。请联网后重试，游客记录仍在本机。')
      if (!isName(id)) return notice('用户名需以英文字母开头，包含 2–24 位字母、数字或下划线。')
      const pass = fields.password.value
      if (!login && !rotate) {
        const failure = validatePassword(pass, fields.repeat.value)
        if (failure) return notice(failure)
      }
      const old = fields.previous?.value.toLowerCase().replace(/[\s-]/g, '')
      if (recover && !/^[0-9a-f]{32}$/.test(old)) return notice('请输入完整的原恢复码。')
      setBusy(true)
      submitEl.disabled = true
      submitEl.textContent = '请稍候…'
      const dialog = root.closest('dialog')
      const close = dialog.querySelector('[data-act=close]')
      const stop = (e) => e.preventDefault()
      dialog.addEventListener('cancel', stop)
      close.disabled = true
      notice('')
      try {
        flush()
        if (login) {
          await (await auth()).login(id, pass)
          location.reload()
          return
        }
        if (change) {
          if (fields.current.value === pass) return notice('新密码与当前密码相同。')
          await (await auth()).change(account, fields.current.value, pass)
          back()
          notify('密码已更新')
          return
        }
        const failure = await send({
          action: mode,
          name: id,
          key: code,
          previous: old,
          password: pass,
        })
        if (failure) {
          if (failure === messages.full) {
            const line = root.querySelector('.seatLine')
            if (line) {
              line.textContent = failure
              form.hidden = true
              return
            }
          }
          return notice(failure)
        }
        if (rotate) {
          back()
          notify('新恢复码已生效')
          return
        }
        mount('login', id, join ? '注册成功，请登录。' : '密码已重置，请重新登录。')
      } catch (err) {
        notice(
          err?.status === 429
            ? messages.slow
            : login
              ? '登录失败，请核对用户名大小写、密码和网络。'
              : change
                ? '请检查当前密码和网络。'
                : messages.unready,
        )
      } finally {
        dialog.removeEventListener('cancel', stop)
        close.disabled = false
        setBusy(false)
        submitEl.disabled = false
        submitEl.textContent = submit
        for (const input of form.querySelectorAll('input[type=password]')) input.value = ''
      }
    }
  }
  return mount
}
