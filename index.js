import makeWASocket, {
  Browsers,
  DisconnectReason,
  fetchLatestBaileysVersion,
  useMultiFileAuthState
} from 'baileys'
import P from 'pino'
import fs from 'node:fs'
import path from 'node:path'

// ── Config ──────────────────────────────────────────────────────
const CONFIG = {
  name: 'PLUZZBOTS MD',
  version: 'v1.1.1',
  footer: 'Pluzzbots MD 🤖',
  owner: '6285788995899',
  pairCode: 'PLZZBOTS', // wajib 8 karakter huruf/angka
  image: './background/background.jpg',
  authDir: './auth_info',
  dbPath: './database/grub.json',
  retryMs: 5000,
  pairDelayMs: 3000,
  joinDelayMs: 2500,
  sendDelayMs: 3500,
  maxTextLength: 4000
}

const DEFAULT_SUBJECT = 'Grup WhatsApp'
const DIVIDER = '━━━━━━━━━━━━━━━━'
const CHUNK_SIZE = 3500

// Teks broadcast untuk .sendmessage (boleh multi-baris di antara backtick).
const BROADCAST_TEXT = `╭─〔 💸 FREELANCE BY PLUZZ〕─╮

📢 mau dapet uang dari rumah?

kerja ama gw aja. terima freelance seperti 
sewa whatsapp

〔 💵 sᴇᴡᴀ ᴡᴀ 〕

➤ 1 pesan : Rp600
➤ 10 pesan : Rp6.000
➤ 20 pesan : Rp12.000
➤ 30 pesan : Rp18.000
➤ 40 pesan : Rp24.000
➤ 50 pesan : Rp30.000
➤ 60 pesan : Rp36.000
➤ 70 pesan : Rp42.000
➤ 80 pesan : Rp48.000
➤ 90 pesan : Rp54.000
➤ 100 pesan : Rp60.000
💵*ATURAN SEWAWA WAJIB*:
tautkan perangkat dari kode yang diberikan pluzz. lalu tinggal diam. dan menunggu. gunakan nomor lain untuk menghubungi pluzz. agar tidak lost contact


〔 📩 ᴋᴏɴᴛᴀᴋ 〕

WhatsApp: 085788995899

╰─── ᴘᴇʟᴜᴀɴɢ ᴄᴜᴀɴ ʟᴜ! ───╯`

const INVITE_LINKS = [
  'https://chat.whatsapp.com/HLdApxoyOUM3LB79llFZxl',
  'https://chat.whatsapp.com/KjxwrHZkPcg0dnU6T7lQqK',
  'https://chat.whatsapp.com/GklkLMsKmKT7pVbXOZCEgr',
  'https://chat.whatsapp.com/FovNrzSJ3N7Ki5bUiX5l5f',
  'https://chat.whatsapp.com/GDn7BvouedP0vrsR0ke5mF',
  'https://chat.whatsapp.com/HbwODowenHP9MeFUsQaxbA',
  'https://chat.whatsapp.com/KF7zcv7v8t96sps5X4Hxrv',
  'https://chat.whatsapp.com/DMaMaZoBJSiGsiVq2Rh7If',
  'https://chat.whatsapp.com/FLrkCnMBrJs9nfnx7vwFwb',
  'https://chat.whatsapp.com/HCfIFDgi13n5eExcvyIcrr',
  'https://chat.whatsapp.com/Jrbyo6215lbLkd1xjuqCPl',
  'https://chat.whatsapp.com/BsqHI9S4A65GKPXy8N6Ugp',
  'https://chat.whatsapp.com/CRlrXbfqfkEJKly1xkFXn8',
  'https://chat.whatsapp.com/EjpITZiDURCG6rmoV12Sw7',
  'https://chat.whatsapp.com/H4fcJ5N9PCXCkt5YmcuIbu',
  'https://chat.whatsapp.com/G9iQxaey17OKrBLvdZo16T',
  'https://chat.whatsapp.com/C4nCn2u3PUCIlm4wcLoIG5',
  'https://chat.whatsapp.com/Buo5ZA1UDTpJkw0NE6dg6Z',
  'https://chat.whatsapp.com/EB578aONGEAHGykRq8gEv5',
  'https://chat.whatsapp.com/KFgBdmPBEVYBBIVj80EA5c',
  'https://chat.whatsapp.com/C6to0pnp2LkAx7pZ2VRaip',
  'https://chat.whatsapp.com/5zdN5GsN2ufGfgdcz9ahtU',
  'https://chat.whatsapp.com/FXJCcgcFXlHC5GkvFEhwmG',
  'https://chat.whatsapp.com/J6iWgP19A1a0chq6aCVjjE',
  'https://chat.whatsapp.com/JtW7dg2peyi9aIN8CEG2VI',
  'https://chat.whatsapp.com/invite/C6zG8V46mYW26nn7j1stuf',
  'https://chat.whatsapp.com/invite/JtfptnAHICx45nIJt56qi6',
  'https://chat.whatsapp.com/invite/Bl5rbzrL2raC2T3JlmtrtR',
  'https://chat.whatsapp.com/invite/HMJhcBq7G7V2gnGEPIv8p1',
  'https://chat.whatsapp.com/invite/LiFPFFGq4abBfWQQtKW4Ok',
  'https://chat.whatsapp.com/invite/JXQmqpsErxe6wTq4UkzcFw',
  'https://chat.whatsapp.com/invite/GzpOHkPLDESBJCwHupMffY',
  'https://chat.whatsapp.com/invite/FogziwHqByKCr9EbNsb98j',
  'https://chat.whatsapp.com/IiukjbJGj8s1SzrY44N4DS',
  'https://chat.whatsapp.com/FyYrV6CkwSGLtNfbD9eK5S',
  'https://chat.whatsapp.com/BhGS5OidyOZ9bRut8aLphX',
  'https://chat.whatsapp.com/Jxq6p9DBlWeGPzgniwkXXe',
  'https://chat.whatsapp.com/FbL9NuT9PVrKpeayUxfsuO',
  'https://chat.whatsapp.com/Chgl9S6tIUD7zzaqtuXa6R',
  'https://chat.whatsapp.com/B4rTvnIG9hBCnbcuw5WTc2'
]

// Hilangkan link duplikat berdasarkan kode undangan.
const seenCodes = new Set()
const GROUP_LINKS = INVITE_LINKS.filter((link) => {
  const code = inviteCode(link)
  return code && !seenCodes.has(code) && seenCodes.add(code)
})

const MENUS = {
  main: ['MENU UTAMA', [
    ['.menu', 'tampilkan menu'],
    ['.grub', 'menu grup'],
    ['.savenomor', 'simpan kontak']
  ]],
  group: ['MENU GRUP', [
    ['.joingrub', 'gabung ke semua grup'],
    ['.addgrub', 'daftarkan grup ini'],
    ['.delgrub', 'hapus grup ini'],
    ['.listgrub', 'lihat grup terdaftar'],
    ['.sendmessage', 'kirim broadcast']
  ]]
}

const logger = P({ level: 'silent' })

// ── Helpers ─────────────────────────────────────────────────────
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const digits = (value) => String(value || '').split('@')[0].split(':')[0].replace(/\D/g, '')
const isGroup = (jid) => typeof jid === 'string' && jid.endsWith('@g.us')
const isPhone = (jid) => typeof jid === 'string' && jid.endsWith('@s.whatsapp.net')

function inviteCode(link) {
  try {
    return new URL(link).pathname.split('/').filter(Boolean).pop() || ''
  } catch {
    return ''
  }
}

function parsePairCode(value) {
  const code = String(value || '').replace(/[^a-z0-9]/gi, '').toUpperCase()
  if (code.length !== 8) {
    throw new Error(`Pairing code harus 8 karakter huruf/angka, sekarang "${code}" (${code.length}).`)
  }
  return code
}

function now() {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta'
  }).format(new Date()) + ' WIB'
}

// Pecah teks panjang per baris agar tidak terpotong di tengah kalimat.
function splitLines(text, max = CHUNK_SIZE) {
  const parts = []
  let current = ''
  for (const raw of String(text).split('\n')) {
    const line = raw.slice(0, max)
    if (current && current.length + line.length + 1 > max) {
      parts.push(current)
      current = line
    } else {
      current = current ? `${current}\n${line}` : line
    }
  }
  if (current) parts.push(current)
  return parts
}

// ── Tampilan pesan ──────────────────────────────────────────────
const item = (label, value) => `${label}  ›  ${value}`

function card(title, rows, startedAt) {
  const meta = startedAt ? `⚡ ${Date.now() - startedAt} ms  ·  ${now()}` : `🕒 ${now()}`
  return [
    `✦ *${title}* ✦`,
    DIVIDER,
    '',
    ...rows,
    '',
    DIVIDER,
    meta,
    `_${CONFIG.footer} · ${CONFIG.version}_`
  ].join('\n')
}

function menuText(name, startedAt) {
  const [title, commands] = MENUS[name]
  return card(title, commands.map(([cmd, desc]) => item(`▸ *${cmd}*`, desc)), startedAt)
}

// ── Kirim pesan ─────────────────────────────────────────────────
const sendText = (sock, jid, text) => sock.sendMessage(jid, { text })

// Gambar dibaca sekali lalu disimpan di memori.
// Agar gambar langsung tampil (tanpa tap download), Baileys butuh `jimp`
// atau `sharp` untuk membuat thumbnail: npm i jimp
let menuImage = null

function getMenuImage() {
  if (menuImage === null) {
    menuImage = fs.existsSync(CONFIG.image) ? fs.readFileSync(CONFIG.image) : false
  }
  return menuImage
}

async function sendMenu(sock, jid, caption) {
  const image = getMenuImage()
  if (!image) return sendText(sock, jid, caption)

  try {
    return await sock.sendMessage(jid, { image, caption })
  } catch (error) {
    console.error('Gagal kirim gambar menu:', error?.message || error)
    return sendText(sock, jid, caption)
  }
}

async function warnIfNoImageLib() {
  for (const lib of ['sharp', 'jimp']) {
    try {
      await import(lib)
      return
    } catch {}
  }
  console.warn('⚠️ Thumbnail gambar tidak bisa dibuat, gambar menu harus di-download dulu. Jalankan: npm i jimp')
}

// ── Pesan masuk ─────────────────────────────────────────────────
const WRAPPERS = [
  'ephemeralMessage',
  'viewOnceMessage',
  'viewOnceMessageV2',
  'viewOnceMessageV2Extension',
  'documentWithCaptionMessage'
]

function unwrap(message) {
  let content = message
  while (content) {
    const wrapper = WRAPPERS.find((key) => content[key]?.message)
    if (!wrapper) break
    content = content[wrapper].message
  }
  return content || {}
}

function getText(message) {
  const c = unwrap(message.message)
  return (
    c.conversation ||
    c.extendedTextMessage?.text ||
    c.imageMessage?.caption ||
    c.videoMessage?.caption ||
    c.documentMessage?.caption ||
    ''
  )
}

// Ambil JID pengirim berbasis nomor telepon (bukan LID) bila tersedia.
function getSenderJid(message) {
  const key = message.key || {}
  const candidates = isGroup(key.remoteJid)
    ? [key.participantAlt, key.participant]
    : [key.remoteJidAlt, key.remoteJid]
  return candidates.find(isPhone) || ''
}

const isOwner = (message, number) =>
  Boolean(message.key?.fromMe) || (number !== '' && number === CONFIG.owner)

// ── Database grup ───────────────────────────────────────────────
function ensureDbDir() {
  fs.mkdirSync(path.dirname(CONFIG.dbPath), { recursive: true })
}

function readGroups() {
  ensureDbDir()
  if (!fs.existsSync(CONFIG.dbPath)) return []

  let data
  try {
    data = JSON.parse(fs.readFileSync(CONFIG.dbPath, 'utf8'))
  } catch (error) {
    // Jangan return array kosong saat JSON rusak: data lama bisa tertimpa.
    throw new Error(`Database grup rusak (${CONFIG.dbPath}): ${error.message}`)
  }
  if (!Array.isArray(data)) throw new Error('Database grup harus berupa array.')

  const groups = data
    .map((entry) => (typeof entry === 'string' ? { jid: entry } : entry))
    .filter((entry) => entry && isGroup(entry.jid))

  // Hapus duplikat tanpa mengubah urutan.
  return [...new Map(groups.map((g) => [g.jid, {
    jid: g.jid,
    subject: String(g.subject || DEFAULT_SUBJECT),
    addedAt: g.addedAt || null
  }])).values()]
}

function writeGroups(groups) {
  ensureDbDir()
  const tmp = `${CONFIG.dbPath}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(groups, null, 2), 'utf8')
  fs.renameSync(tmp, CONFIG.dbPath)
}

// ── Kunci tugas panjang (join / broadcast tidak boleh bersamaan) ─
let busyTask = null

async function exclusive(sock, jid, name, task) {
  if (busyTask) {
    return sendText(sock, jid, `⏳ Bot sedang menjalankan *${busyTask}*. Tunggu sampai selesai.`)
  }
  busyTask = name
  try {
    return await task()
  } finally {
    busyTask = null
  }
}

// ── Perintah ────────────────────────────────────────────────────
function vcard(name, number) {
  const safeName = String(name || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')

  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${safeName}`,
    `TEL;TYPE=CELL;TYPE=VOICE;waid=${number}:+${number}`,
    'END:VCARD'
  ].join('\n')
}

async function saveContact(sock, jid, number, name) {
  if (!number) {
    return sendText(sock, jid, '❌ Nomor tidak terbaca (kemungkinan ID tersembunyi / LID).')
  }

  try {
    await sock.sendMessage(jid, {
      contacts: { displayName: name, contacts: [{ vcard: vcard(name, number) }] }
    })
    await sendText(sock, jid, `✅ *Kontak dibuat*\n\n${item('▸ Nama', name)}\n${item('▸ Nomor', number)}`)
  } catch (error) {
    console.error('Gagal membuat kontak:', error?.message || error)
    await sendText(sock, jid, '❌ Kontak gagal dibuat.')
  }
}

async function joinGroups(sock, jid) {
  await sendText(sock, jid, `🔗 Memproses *${GROUP_LINKS.length}* link grup...`)

  let joined = 0
  const lines = []

  for (const link of GROUP_LINKS) {
    const code = inviteCode(link)
    try {
      await sock.groupAcceptInvite(code)
      joined++
      lines.push(`✅ ${code}`)
    } catch (error) {
      lines.push(`❌ ${code || link}`)
      console.error('Gagal join grup:', error?.message || error)
    }
    await sleep(CONFIG.joinDelayMs)
  }

  await sendText(sock, jid, card('HASIL JOIN GRUP', [
    item('✅ Berhasil', joined),
    item('❌ Gagal', GROUP_LINKS.length - joined),
    item('📊 Total', GROUP_LINKS.length)
  ]))

  for (const part of splitLines(lines.join('\n'))) {
    await sendText(sock, jid, part)
  }
}

async function addGroup(sock, jid, subject) {
  if (!isGroup(jid)) {
    return sendText(sock, jid, '❌ .addgrub hanya bisa dipakai di dalam grup.')
  }

  const groups = readGroups()
  if (groups.some((group) => group.jid === jid)) {
    return sendText(sock, jid, 'ℹ️ Grup ini sudah terdaftar.')
  }

  groups.push({ jid, subject, addedAt: new Date().toISOString() })
  writeGroups(groups)

  return sendText(sock, jid, `✅ *Grup terdaftar*\n\n${item('▸ Nama', subject)}\n${item('▸ Total', groups.length)}`)
}

async function removeGroup(sock, jid) {
  if (!isGroup(jid)) {
    return sendText(sock, jid, '❌ .delgrub hanya bisa dipakai di dalam grup.')
  }

  const groups = readGroups()
  const rest = groups.filter((group) => group.jid !== jid)
  if (rest.length === groups.length) {
    return sendText(sock, jid, 'ℹ️ Grup ini belum terdaftar.')
  }

  writeGroups(rest)
  return sendText(sock, jid, `✅ *Grup dihapus*\n\n${item('▸ Sisa', rest.length)}`)
}

async function listGroups(sock, jid) {
  const groups = readGroups()
  if (!groups.length) {
    return sendText(sock, jid, '📭 Belum ada grup. Pakai .addgrub di dalam grup.')
  }

  const rows = groups
    .flatMap((group, i) => [`${i + 1}. *${group.subject}*`, `     _${group.jid}_`, ''])
    .slice(0, -1)

  for (const part of splitLines(card(`DAFTAR GRUP (${groups.length})`, rows))) {
    await sendText(sock, jid, part)
  }
}

async function broadcast(sock, jid) {
  if (!BROADCAST_TEXT.trim()) {
    return sendText(sock, jid, '❌ Teks broadcast kosong. Isi BROADCAST_TEXT di index.js lalu jalankan ulang bot.')
  }
  if (BROADCAST_TEXT.length > CONFIG.maxTextLength) {
    return sendText(sock, jid, `❌ Teks terlalu panjang (maks ${CONFIG.maxTextLength} karakter).`)
  }

  const groups = readGroups()
  if (!groups.length) {
    return sendText(sock, jid, '📭 Belum ada grup. Daftarkan dulu dengan .addgrub.')
  }

  await sendText(sock, jid, `📢 *Broadcast dimulai*\n\n${item('▸ Tujuan', groups.length)}\n\n_Mohon tunggu laporan akhir._`)

  let sent = 0
  const failed = []

  for (const group of groups) {
    try {
      await sock.sendMessage(group.jid, { text: BROADCAST_TEXT })
      sent++
    } catch (error) {
      failed.push(group.subject || group.jid)
      console.error(`Gagal kirim ke ${group.jid}:`, error?.message || error)
    }
    await sleep(CONFIG.sendDelayMs)
  }

  await sendText(sock, jid, card('LAPORAN BROADCAST', [
    item('📊 Total', groups.length),
    item('✅ Terkirim', sent),
    item('❌ Gagal', failed.length)
  ]))

  if (failed.length) {
    const list = ['*Grup yang gagal:*', '', ...failed.map((name, i) => `${i + 1}. ${name}`)]
    for (const part of splitLines(list.join('\n'))) {
      await sendText(sock, jid, part)
    }
  }
}

// ── Handler pesan ───────────────────────────────────────────────
async function handleMessage(sock, message) {
  const startedAt = Date.now()
  const jid = message?.key?.remoteJid
  if (!message?.message || !jid || jid === 'status@broadcast') return

  const text = getText(message).trim()
  if (!text.startsWith('.')) return

  // Perintah bot hanya untuk owner.
  const number = digits(getSenderJid(message))
  if (!isOwner(message, number)) return

  const command = text.split(/\s+/)[0].toLowerCase()
  const inGroup = isGroup(jid)
  // Di chat pribadi, pushName milik owner sendiri, bukan lawan bicara.
  const pushName = message.key.fromMe && !inGroup ? '' : message.pushName || ''

  try {
    switch (command) {
      case '.menu':
        return await sendMenu(sock, jid, menuText('main', startedAt))

      case '.grub':
        return await sendMenu(sock, jid, menuText('group', startedAt))

      case '.joingrub':
        return await exclusive(sock, jid, 'joingrub', () => joinGroups(sock, jid))

      case '.savenomor':
        return await saveContact(sock, jid, number, pushName || `Kontak ${number || 'Baru'}`)

      case '.addgrub': {
        const meta = inGroup ? await sock.groupMetadata(jid).catch(() => null) : null
        return await addGroup(sock, jid, meta?.subject || DEFAULT_SUBJECT)
      }

      case '.delgrub':
        return await removeGroup(sock, jid)

      case '.listgrub':
        return await listGroups(sock, jid)

      case '.sendmessage':
        return await exclusive(sock, jid, 'sendmessage', () => broadcast(sock, jid))
    }
  } catch (error) {
    console.error(`Error pada ${command}:`, error?.stack || error)
    await sendText(sock, jid, `❌ Terjadi kesalahan pada *${command}*.\n_Cek log di terminal._`).catch(() => {})
  }
}

// ── Koneksi WhatsApp ────────────────────────────────────────────
let retryTimer = null
let starting = false
let autoRetry = true
let activeSock = null

async function requestPairCode(sock, state) {
  if (state.requested || sock.authState.creds.registered) return
  state.requested = true

  try {
    await sleep(CONFIG.pairDelayMs)

    const phone = digits(CONFIG.owner)
    if (!phone) throw new Error('CONFIG.owner tidak valid.')

    // Baileys mendukung kode custom (argumen ke-2, tepat 8 karakter).
    const typed = parsePairCode(CONFIG.pairCode)
    // PAIR_VARIANT=zero: server dikirimi PLZZB0TS, di HP tetap ketik PLZZBOTS.
    const wire = process.env.PAIR_VARIANT === 'zero' ? typed.replace(/O/g, '0') : typed

    await sock.requestPairingCode(phone, wire)
    console.log(`🔑 Ketik di HP: ${typed.slice(0, 4)}-${typed.slice(4)}`)
    if (wire !== typed) console.log(`ℹ️  Dikirim ke server: ${wire}`)
    console.log('➡️  WhatsApp > Perangkat tertaut > Tautkan perangkat > Tautkan dengan nomor telepon.')
  } catch (error) {
    state.requested = false
    console.error('Gagal meminta pairing code:', error?.message || error)
  }
}

async function getWaVersion() {
  try {
    const { version } = await fetchLatestBaileysVersion()
    console.log(`ℹ️  Versi WhatsApp Web ${version.join('.')}`)
    return version
  } catch (error) {
    console.error('Gagal ambil versi terbaru, pakai bawaan Baileys:', error?.message || error)
    return undefined
  }
}

function scheduleRetry() {
  if (!autoRetry || retryTimer) return
  console.log(`🔄 Menyambung ulang dalam ${CONFIG.retryMs / 1000} detik...`)
  retryTimer = setTimeout(() => {
    retryTimer = null
    startBot()
  }, CONFIG.retryMs)
}

async function startBot() {
  if (starting) return
  starting = true

  try {
    const { state, saveCreds } = await useMultiFileAuthState(CONFIG.authDir)
    const version = await getWaVersion()

    const sock = makeWASocket({
      auth: state,
      logger,
      printQRInTerminal: false,
      ...(version && { version }),
      browser: Browsers.ubuntu('Chrome'), // pairing code butuh nama browser yang valid
      markOnlineOnConnect: false,
      syncFullHistory: false
    })

    activeSock = sock
    const pairState = { requested: false }

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('messages.upsert', ({ messages, type }) => {
      if (type !== 'notify') return
      for (const message of messages) {
        handleMessage(sock, message).catch((error) => {
          console.error('Error handler pesan:', error?.stack || error)
        })
      }
    })

    sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
      if (connection === 'connecting') {
        console.log('🔄 Menghubungkan ke WhatsApp...')
        if (!sock.authState.creds.registered) requestPairCode(sock, pairState)
      }

      if (connection === 'open') {
        console.log(`✅ Terhubung · ${CONFIG.name} ${CONFIG.version}`)
      }

      if (connection !== 'close') return

      pairState.requested = false
      const code = lastDisconnect?.error?.output?.statusCode
      console.log(`⚠️ Koneksi terputus (kode: ${code ?? 'tidak diketahui'}).`)

      if (code === 405) {
        console.log('ℹ️  Kode 405: jalankan "npm i baileys@latest", hapus auth_info, lalu coba lagi.')
      }
      if (code === DisconnectReason.loggedOut) {
        autoRetry = false
        return console.log('❌ Sesi logout. Hapus folder auth_info lalu tautkan ulang.')
      }
      if (code === DisconnectReason.connectionReplaced) {
        autoRetry = false
        return console.log('❌ Sesi digantikan koneksi lain. Tutup sesi lain lalu jalankan ulang bot.')
      }

      scheduleRetry()
    })
  } catch (error) {
    console.error('Gagal memulai bot:', error?.stack || error)
    scheduleRetry()
  } finally {
    starting = false
  }
}

// ── Proses ──────────────────────────────────────────────────────
function shutdown(signal) {
  console.log(`\n🛑 Menerima ${signal}, menghentikan bot...`)
  autoRetry = false
  clearTimeout(retryTimer)
  try { activeSock?.end(undefined) } catch {}
  setTimeout(() => process.exit(0), 500)
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('unhandledRejection', (reason) => console.error('Unhandled rejection:', reason))
process.on('uncaughtException', (error) => console.error('Uncaught exception:', error))

// Validasi pairing code saat startup supaya salah konfigurasi langsung ketahuan.
try {
  parsePairCode(CONFIG.pairCode)
} catch (error) {
  console.error(`❌ ${error.message}`)
  process.exit(1)
}

await warnIfNoImageLib()
startBot()
