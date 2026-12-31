import { accountForms } from './access.mjs?v=34yaji1'
import { createYajiAuth, hasLogin, offlineIdentity } from './auth.mjs?v=36start2'
import { openDisk, createProfile } from './profile.mjs?v=34yaji1'

const count = (s) =>
  Object.keys(s.cards).length +
  ' 个已学词、' +
  Object.keys(s.notes).length +
  ' 条笔记、' +
  s.stars.length +
  ' 个收藏'
const fmt = (at) => new Date(at).toLocaleString('zh-CN', { hour12: false })
const title = {
  card: '复习进度',
  note: '笔记',
  session: '未完成的练习',
  setting: '学习设置',
  custom: '自定义词条',
  star: '收藏',
  day: '学习统计',
}
export function createPanel({
  show,
  transition,
  dismiss,
  esc,
  notify,
  guest,
  engine,
  safe,
  apply,
  canApply,
  drawHome,
  flush,
  icon,
}) {
  let profile,
    identity,
    auth,
    guestSnapshot,
    status = '',
    timer,
    watch,
    working = false
  const localExitNotice = 'yaji.localExitNotice'
  let loading
  function getAuth() {
    loading ??= createYajiAuth().catch((e) => {
      loading = null
      throw e
    })
    return loading
  }
  const button = (key, label, style = 'sub') =>
    '<button type="button" class="' +
    style +
    ' wide" data-cloud="' +
    key +
    '">' +
    esc(label) +
    '</button>'
  const open = () => document.querySelector('dialog[open] #syncPanel')
  let label = '登录',
    retry = 0
  function say(msg, short = label) {
    status = msg
    label = short
    const badge = document.querySelector('.accountBadge')
    if (badge) {
      badge.querySelector('span').textContent = label
      badge.title = '账号与同步 · ' + status
      badge.setAttribute('aria-label', badge.title)
      badge.dataset.status = label
    }
    const reminder = document.querySelector('.homeReminder')
    // A background sync can finish between pointerdown and click.
    if (reminder && short !== '同步中' && reminder.hasChildNodes() !== showGuestPrompt())
      reminder.innerHTML = nudge()
    const el = open()?.querySelector('[role=status]')
    if (el && !open()?.querySelector('.accessForm')) el.textContent = msg
  }
  const banner = (heading, body) =>
    `<div class="syncBanner"><div><b>${esc(heading)}</b><p>${esc(body)}</p></div><img alt="" src="./assets/bud.png"></div>`
  function summary(state) {
    const stats = [
      [Object.keys(state.cards).length, '个已学词'],
      [state.stars.length, '个收藏'],
      [Object.keys(state.notes).length, '条笔记'],
      [Object.keys(state.custom).length, '个自定义词'],
    ]
    const session = state.session
    return (
      '<div class="syncStats">' +
      stats.map(([n, text]) => `<div><b>${n}</b> <small>${text}</small></div>`).join('') +
      '</div>' +
      (session
        ? `<p class="syncLesson">${icon('book-open', 17)}${esc(engine.modes[session.mode])} · 已完成 ${session.index} / ${session.items.length}</p>`
        : '')
    )
  }
  function describeConflict(kind, value) {
    if (value === null) return '已删除或完成'
    if (kind === 'session')
      return (
        engine.modes[value.mode] +
        ' · 已完成 ' +
        value.index +
        ' / ' +
        value.items.length +
        ' · 当前词 ' +
        value.items[value.index].k +
        (value.draft ? ' · 草稿 ' + value.draft : '')
      )
    if (kind === 'card')
      return (
        (value.skipped ? '已跳过' : '下次复习 ' + fmt(value.due)) +
        ' · 错误 ' +
        value.misses +
        ' 次' +
        (value.error ? ' · 待强化' : '')
      )
    if (kind === 'custom') return value.w + ' · ' + value.zh
    if (kind === 'star') return '已收藏'
    if (kind === 'day')
      return (
        '作答 ' + value.answers + ' 次 · 正确 ' + value.correct + ' 次 · 新词 ' + value.new + ' 个'
      )
    if (kind === 'setting')
      return (
        {
          book: '词书顺序', exam: '进阶词优先', example: '例句优先', random: '随机抽取',
          dark: '深色',
          light: '浅色',
          true: '开启',
          false: '关闭',
          gb: '英音',
          us: '美音',
          auto: '自动选择',
          offline: '内置语音',
        }[value] ?? engine.books[value]?.[0] ?? String(value)
      )
    return String(value)
  }
  function syncControls(busy) {
    const root = open()
    if (!root) return
    root.setAttribute('aria-busy', String(busy))
    for (const control of root.querySelectorAll('[data-cloud=sync], [data-cloud=logout]'))
      control.disabled = busy
  }
  function render(body) {
    show(
      '账号与同步',
      '<section id="syncPanel">' +
        body +
        '<p role="status" aria-live="polite">' +
        esc(status) +
        '</p></section>',
      'accountDialog',
    )
    const root = open()
    syncControls(!!profile?.busy || working)
    for (const el of root.querySelectorAll('[data-cloud]'))
      el.onclick = () => action(el.dataset.cloud)
  }
  const forms = accountForms({
    render,
    transition,
    dismiss,
    open,
    esc,
    banner,
    auth: getAuth,
    flush,
    back: panel,
    notify,
    busy: () => working,
    setBusy: (value) => {
      working = value
      syncControls(working || !!profile?.busy)
    },
  })
  function login() {
    if (!navigator.locks)
      return render('<p>此浏览器暂不支持账号同步，仍可使用游客模式和本地备份。</p>')
    status = ''
    forms()
  }
  document.querySelector('dialog').addEventListener('close', () => {
    // Remove credentials and recovery material when a dialog is dismissed.
    const previous = document.querySelector('dialog:not([open]) #syncPanel:has(.accessForm)')
    if (previous) previous.replaceChildren()
  })
  let guestProgress = false
  function showGuestPrompt() {
    return Boolean(profile && guestProgress && profile.canImport)
  }
  function nudge() {
    if (!showGuestPrompt()) return ''
    return (
      '<button class="copyNudge" data-act="guestPreview">' +
      icon('book-open', 22) +
      '<span><b>这台设备上有游客进度</b><small>仅空账号可复制。开始学习或保存设置前，请先查看。</small></span><strong>查看</strong></button>'
    )
  }
  function subtitle() {
    if (profile.canImport) return '已登录 · 云端还没有学习记录'
    return profile.pending ? '进度已保存在本机，等待同步' : '上次同步 ' + fmt(profile.at)
  }
  function panel() {
    if (!profile) {
      if (identity || hasLogin())
        return render(
          '<p>当前使用游客记录。关闭重复的芽记标签页，检查网络后重新载入账号。</p>' +
            button('reload', '重新载入') +
            button('logout', '退出本机账号'),
        )
      return login()
    }
    const c = profile.conflict
    let html = banner(identity.handle || '已登录', subtitle()) + summary(profile.current)
    if (!canApply()) {
      html +=
        '<p>当前练习已保存在本机。回到首页即可载入其他设备的进度、处理冲突或备份。</p><button class="primary wide" data-act="go home">保存并回到首页</button>'
    } else if (c) {
      const field = {
        goal: '每日新词目标',
        theme: '外观',
        voice: '发音',
        order: '新词顺序',
        book: '词书',
        batch: '每组词数',
        autoplay: '自动发音',
        accent: '口音',
      }
      const key = c.kind === 'setting' ? field[c.key] : c.kind === 'session' ? '' : c.key
      const pretty = (v) => esc(describeConflict(c.kind, v))
      html +=
        '<h3>' +
        esc(title[c.kind] || c.kind) +
        (key ? ' · ' + esc(key) : '') +
        '</h3>' +
        '<p>两台设备修改了同一项。请选择保留的版本，其他记录会继续同步。</p>' +
        '<div class="versions"><div><small>本机版本</small><div class="choiceText">' +
        pretty(c.mine) +
        '</div>' +
        button('mine', '保留本机版本') +
        '</div><div><small>云端版本</small><div class="choiceText">' +
        pretty(c.theirs) +
        '</div>' +
        button('theirs', '保留云端版本') +
        '</div></div>'
    } else {
      html +=
        '<small>联网后自动上传。回到首页时载入其他设备的进度。</small>' +
        button('sync', '立即同步', 'primary')
      if (profile.canImport)
        html +=
          (guestProgress
            ? '<p class="importTip">仅空账号可复制游客进度。开始学习或保存设置前，请先查看。</p>'
            : '') + button('preview', '查看本机游客进度')
      html +=
        '<div class="two">' +
        button('snap', '创建云端快照') +
        button('history', '查看与下载快照') +
        '</div>'
    }
    html +=
      '<div class="accountSafety">' +
      button('change', '修改密码', 'link') +
      (identity.handle ? button('rotate', '设置恢复码', 'link') : '') +
      '</div>'
    render(html + button('logout', '退出并返回游客记录', 'link'))
  }
  async function run(opts = {}, manual = false) {
    if (!profile || profile.busy) {
      say('同步进行中，请稍后查看')
      return 'busy'
    }
    if (!manual && (document.hidden || profile.conflict)) return
    if (!navigator.onLine) {
      say('当前离线，进度保存在本机，联网后自动同步。', '离线')
      return 'offline'
    }
    say('同步中…', '同步中')
    syncControls(true)
    try {
      const result = await profile.sync({
        ...opts,
        safe: () =>
          safe() ||
          !!(open() && canApply() && (manual || open().querySelector('[data-cloud=sync]'))),
        apply,
      })
      retry = 0
      const labels = {
        synced: '已同步',
        updated: '已同步',
        deferred: '待载入',
        conflict: '有冲突',
        occupied: '未复制',
        retained: '已保留关联词',
      }
      say(
        {
          synced: profile.canImport ? '已登录，云端暂无进度' : '已同步',
          occupied: '另一台设备已写入记录。本次未复制游客存档，已载入云端进度。游客原件还在本机。',
          retained: '已同步。其他设备仍在使用这个自定义词，已保留词条和相关记录。',
          updated: '已载入最新进度',
          deferred: '已保存在本机，回到首页后载入云端进度',
          conflict: '有一项改动需要你选择',
        }[result],
        result === 'synced' && profile.canImport ? '已登录' : labels[result],
      )
      // Keep the existing controls and focus on an unchanged background pull.
      const standard = open()?.querySelector('[data-cloud=sync]')
      if (!manual && standard && result === 'synced' &&
          !!open().querySelector('[data-cloud=preview]') === profile.canImport) {
        open().querySelector('.syncBanner p').textContent = subtitle()
      } else if (open() && (manual || standard)) panel()
      else if (result === 'conflict') notify('同步有冲突，请到设置里选择保留的版本')
      else if (['updated', 'retained', 'occupied'].includes(result) && safe()) {
        drawHome()
        notify(result === 'updated' ? '已载入最新学习进度' : status)
      }
      return result
    } catch (e) {
      if (e.message === '云端已有进度，请先同步' || e.message === '请重新预览游客记录') {
        say(e.message, '待同步')
        if (open()) panel()
      } else if (e?.status === 401) {
        say('登录已过期，请退出并重新登录。待同步记录会留在此账号下。', '需登录')
      } else {
        say(
          e?.status === 400
            ? '云端未接受这批更改。请导出备份，检查记录大小或账号容量。'
            : '同步未完成，记录已保存在本机。将自动重试，也可先导出备份。',
          '待重试',
        )
        schedule(Math.min(60000, 5000 * 2 ** retry++))
      }
      if (!manual && safe() && retry <= 1) notify('暂未同步，已保存在本机')
      return 'failed'
    } finally {
      syncControls(working)
    }
  }
  function schedule(delay = 2300) {
    if (!profile) return
    clearTimeout(timer)
    timer = setTimeout(() => {
      if (working || profile.busy) {
        schedule(1000)
        return
      }
      if (!document.querySelector('dialog[open]') || open()?.querySelector('[data-cloud=sync]'))
        run()
    }, delay)
  }
  async function action(key) {
    if (working) return
    working = true
    syncControls(true)
    try {
      if (['change', 'rotate'].includes(key) && profile) {
        if (profile.busy) {
          say('请等待同步完成再试')
          return
        }
        status = ''
        if (!identity.handle) {
          say('请联网重新打开后再设置账号。')
          return
        }
        return forms(key, identity.handle)
      }
      if (key === 'reload') {
        flush()
        location.reload()
        return
      }
      if (key === 'logout') {
        if (profile?.busy) {
          say('请等待本次同步结束')
          return
        }
        if (
          !confirm(
            '退出后回到游客进度。账号的本地副本和待同步记录会保留在此浏览器，下次使用同一账号可继续。确定退出？',
          )
        )
          return
        flush()
        auth ??= await getAuth()
        watch?.()
        try {
          await auth.logout()
        } catch (e) {
          // A local sign-out may clear the device session before the
          // remote acknowledgement arrives. Don't keep the signed-in
          // editor open when its local credentials are already gone.
          if (hasLogin()) {
            if (profile) watch = auth.watch(identity.id, leave)
            throw e
          }
          try {
            sessionStorage.setItem(localExitNotice, '1')
          } catch {}
        }
        profile?.close()
        location.reload()
        return
      }
      if (key === 'back') return panel()
      if (!canApply()) {
        say('请先回到首页，再手动同步或查看快照。当前练习仍保存在本机。')
        return
      }
      if (key === 'preview' && profile.canImport) {
        status = ''
        guestSnapshot = engine.validate(await guest.load(), dictionary)
        if (!open()) return
        return render(
          banner('本机游客记录', '复制到 ' + (identity.handle || '当前账号')) +
            summary(guestSnapshot) +
            '<p>包括学习记录、设置、笔记、词本和未完成的练习。原游客记录会保留。</p>' +
            button('import', '确认复制到我的云端账号', 'primary') +
            button('back', '取消'),
        )
      }
      if (key === 'sync') return await run({}, true)
      if (key === 'import' && profile.canImport) {
        const current = engine.validate(await guest.load(), dictionary)
        if (!open()) return
        if (
          current.revision !== guestSnapshot.revision ||
          current.writer !== guestSnapshot.writer
        ) {
          say('游客记录已更新，请重新预览后再复制。')
          return panel()
        }
        return await run({ importState: guestSnapshot }, true)
      }
      if (key === 'mine' || key === 'theirs') return await run({ choice: key }, true)
      if (key === 'snap') {
        const r = await run({}, true)
        if (!['synced', 'updated'].includes(r)) return
        const rev = await profile.checkpoint()
        say(rev ? '快照已保存，相同进度只保留一份' : '暂无可备份的云端记录')
      }
      if (key === 'history') {
        const all = await profile.backups()
        if (!open()) return
        status = ''
        return render(
          '<p>最多保留 3 份。下载不会改写学习记录。</p>' +
            (all.length
              ? all
                  .map((s) =>
                    button(
                      'file' + Number(s.rev),
                      (s.reason === 'manual' ? '手动' : '自动') +
                        ' · ' +
                        fmt(s.at) +
                        ' · 下载备份',
                    ),
                  )
                  .join('')
              : '<small>还没有快照</small>') +
            button('back', '返回'),
        )
      }
      if (/^file\d+$/.test(key)) {
        const state = await profile.preview(Number(key.slice(4)))
        if (!open()) return
        const a = document.createElement('a')
        a.href = URL.createObjectURL(
          new Blob([JSON.stringify(state)], { type: 'application/json' }),
        )
        a.download = '芽记单词-云端快照-' + key.slice(4) + '.json'
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 10000)
        say('已导出 ' + count(state) + '。当前学习记录没有改变。')
      }
    } catch {
      say('操作没有完成，请检查网络后重试。')
    } finally {
      working = false
      syncControls(!!profile?.busy)
    }
  }
  let dictionary,
    leaving = false
  function leave() {
    if (leaving) return
    leaving = true
    clearTimeout(timer)
    flush()
    profile?.close()
    location.reload()
  }
  return {
    panel,
    schedule,
    nudge,
    get waitingForCopy() {
      return Boolean(guestProgress && profile?.emptyForCopy)
    },
    previewGuest() {
      if (!profile?.canImport) return panel()
      panel()
      action('preview')
    },
    get signedIn() {
      return !!profile
    },
    get caption() {
      return profile
        ? profile.conflict
          ? '同步冲突 · 请选择版本'
          : '账号与同步 · ' + (status || '已登录')
        : '账号与同步 · 游客模式'
    },
    get waitingForCopy() {
      return Boolean(guestProgress && profile?.emptyForCopy)
    },
    previewGuest() {
      if (!profile?.canImport) return panel()
      panel()
      action('preview')
    },
    get badge() {
      const text = '账号与同步 · ' + (status || label)
      return `<button class="accountBadge" data-act="account" data-status="${esc(label)}" title="${esc(text)}" aria-label="${esc(text)}"><svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6.5 18.5a5 5 0 0 1-.3-10 6.5 6.5 0 0 1 12.6 2 4 4 0 0 1-.3 8Z"/><path d="m9 13 2 2 4-4"/></svg><span>${esc(label)}</span></button>`
    },
    get signedIn() {
      return !!profile
    },
    get caption() {
      return profile
        ? profile.conflict
          ? '同步冲突 · 请选择版本'
          : '账号与同步 · ' + (status || '已登录')
        : '账号与同步 · 游客模式'
    },
    async boot(dict, guestState) {
      guestProgress = !!(
        guestState.session ||
        guestState.stars.length ||
        ['cards', 'custom', 'notes', 'days'].some((k) => Object.keys(guestState[k] || {}).length)
      )
      const signedIn = hasLogin()
      try {
        const localExit = sessionStorage.getItem(localExitNotice)
        if (localExit) sessionStorage.removeItem(localExitNotice)
        if (localExit && !signedIn)
          setTimeout(() => notify('已在本机退出，未收到云端确认。'), 200)
      } catch {}
      if (!signedIn) return guestState
      let disk, api
      try {
        dictionary = dict
        auth = await getAuth()
        identity = navigator.onLine ? await auth.identity({ preferCachedName: true }) : offlineIdentity()
        if (!identity) return guestState
        disk = await openDisk(identity.id)
        api = auth.open(identity.id)
        profile = await createProfile({ api, disk, dict, engine })
        watch = auth.watch(identity.id, leave)
        window.addEventListener('storage', () => {
          if (offlineIdentity()?.id !== identity.id) leave()
        })
        if (offlineIdentity()?.id !== identity.id) {
          leave()
          return guestState
        }
        if (!navigator.onLine) say('当前离线，联网后自动同步。', '离线')
        else if (profile.conflict) say('有一项改动需要你选择', '有冲突')
        else if (profile.pending) say('本机有待同步进度', '待同步')
        else
          say(
            profile.canImport ? '云端暂无学习记录' : '上次同步 ' + fmt(profile.at),
            profile.canImport ? '已登录' : '已同步',
          )
        window.addEventListener('offline', () => say('当前离线，联网后自动同步。', '离线'))
        window.addEventListener('online', () => schedule(250))
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden) schedule(500)
        })
        window.addEventListener('pagehide', () => {
          watch()
          profile.close()
        })
        window.addEventListener('pageshow', (e) => {
          if (e.persisted) location.reload()
        })
        setInterval(() => {
          if (
            !document.hidden &&
            navigator.onLine &&
            safe() &&
            !working &&
            !profile.busy &&
            !profile.conflict
          )
            run()
        }, 120000)
        return profile.current
      } catch {
        api?.close()
        disk?.close()
        profile = null
        label = '游客模式'
        status = '账号未载入，现为游客模式。请确认网络正常并关闭其他芽记标签页。'
        setTimeout(() => notify(status), 200)
        return guestState
      }
    },
    save(s, onError, onSaved) {
      if (!profile) return guest.save(s, onError, onSaved)
      if (!profile.conflict)
        say(
          navigator.onLine ? '本机有新进度' : '已保存在本机，联网后自动同步',
          navigator.onLine ? '待同步' : '离线',
        )
      profile.save(s).then(
        () => {
          schedule()
          onSaved?.()
        },
        () => onError('账号进度写入失败，请检查存储空间。'),
      )
    },
    flush() {
      if (profile) profile.flush()
      else guest.flushPending()
    },
  }
}
