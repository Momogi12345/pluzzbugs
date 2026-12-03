import makeWASocket, {
  Browsers,
  DisconnectReason,
  fetchLatestBaileysVersion,
  useMultiFileAuthState
} from 'baileys'
import P from 'pino'
import fs from 'node:fs'
import path from 'node:path'

// ============================================================
// KONFIGURASI UTAMA
// ============================================================
const CONFIG = {
  phoneNumber: '6285788995899',
  allowedSender: '6285788995899',
  pairingCode: 'PLZZBOTS', // wajib 8 karakter huruf/angka
  botVersion: 'v1.1.1',
  botName: 'PLUZZBOTS MD',
  footerText: 'Pluzzbots MD 🤖',
  menuImagePath: './background/background.jpg',
  authDirectory: './auth_info',
  groupDatabasePath: './database/grub.json',
  reconnectDelayMs: 5000,
  pairingRequestDelayMs: 3000,
  groupJoinDelayMs: 2500,
  broadcastDelayMs: 3500,
  maxBroadcastTextLength: 4000,
  // Isi teks broadcast di sini (boleh multi-baris, tulis di antara backtick).
  broadcastText: `╭─〔 💸 FREELANCE BY PLUZZ〕─╮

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
}

const RAW_GROUP_INVITE_LINKS = [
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

// Hilangkan link duplikat (berdasarkan kode undangan)
const GROUP_INVITE_LINKS = (() => {
  const seen = new Set()
  const result = []
  for (const link of RAW_GROUP_INVITE_LINKS) {
    const code = extractInviteCode(link)
    if (!code || seen.has(code)) continue
    seen.add(code)
    result.push(link)
  }
  return result
})()

const logger = P({ level: 'silent' })

// ============================================================
// UTILITAS
// ============================================================
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function formatWaktu() {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta'
  }).format(new Date()) + ' WIB'
}

function buildCaption(title, sections = [], startTime = Date.now()) {
  const elapsed = Date.now() - startTime
  return [
    `╭━━「 ${title} 」`,
    '',
    ...sections,
    '',
    '┏━━「 INFORMASI BOT 」',
    `┃ 🤖 Versi : ${CONFIG.botVersion}`,
    `┃ ⚡ Respons : ${elapsed} ms`,
    `┃ 🕒 Waktu : ${formatWaktu()}`,
    '┗━━━━━━━━━━━━━━',
    '',
    CONFIG.footerText
  ].join('\n')
}

async function sendText(sock, jid, text) {
  return sock.sendMessage(jid, { text })
}

async function sendMenu(sock, jid, text) {
  try {
    if (fs.existsSync(CONFIG.menuImagePath)) {
      const image = fs.readFileSync(CONFIG.menuImagePath)
      return await sock.sendMessage(jid, { image, caption: text })
    }
  } catch (error) {
    console.error('Gagal memuat/mengirim gambar menu:', error?.message || error)
  }
  return sendText(sock, jid, text)
}

function unwrapMessage(message) {
  let content = message
  while (content) {
    if (content.ephemeralMessage?.message) {
      content = content.ephemeralMessage.message
    } else if (content.viewOnceMessage?.message) {
      content = content.viewOnceMessage.message
    } else if (content.viewOnceMessageV2?.message) {
      content = content.viewOnceMessageV2.message
    } else if (content.viewOnceMessageV2Extension?.message) {
      content = content.viewOnceMessageV2Extension.message
    } else if (content.documentWithCaptionMessage?.message) {
      content = content.documentWithCaptionMessage.message
    } else {
      break
    }
  }
  return content || {}
}

function extractMessageText(message) {
  const content = unwrapMessage(message?.message)
  return (
    content.conversation ||
    content.extendedTextMessage?.text ||
    content.imageMessage?.caption ||
    content.videoMessage?.caption ||
    content.documentMessage?.caption ||
    ''
  )
}

function normalizeNumber(value) {
  return String(value || '').split('@')[0].split(':')[0].replace(/\D/g, '')
}

function isGroupJid(jid) {
  return typeof jid === 'string' && jid.endsWith('@g.us')
}

function isPhoneJid(jid) {
  return typeof jid === 'string' && jid.endsWith('@s.whatsapp.net')
}

function extractInviteCode(link) {
  try {
    const url = new URL(link)
    return url.pathname.split('/').filter(Boolean).pop() || ''
  } catch {
    return ''
  }
}

function normalizePairingCode(value) {
  const code = String(value || '').replace(/[^a-z0-9]/gi, '').toUpperCase()
  if (code.length !== 8) {
    throw new Error(`Pairing code harus tepat 8 karakter huruf/angka, sekarang: "${code}" (${code.length}).`)
  }
  return code
}

// Memecah teks panjang per baris agar tidak terpotong di tengah kalimat.
function chunkByLines(text, maxLength) {
  const chunks = []
  let current = ''
  for (const line of String(text).split('\n')) {
    const piece = line.length > maxLength ? line.slice(0, maxLength) : line
    if (current && current.length + piece.length + 1 > maxLength) {
      chunks.push(current)
      current = piece
    } else {
      current = current ? `${current}\n${piece}` : piece
    }
  }
  if (current) chunks.push(current)
  return chunks
}

// ============================================================
// DATABASE GRUP
// ============================================================
function ensureDatabaseDirectory() {
  fs.mkdirSync(path.dirname(CONFIG.groupDatabasePath), { recursive: true })
}

function loadRegisteredGroups() {
  ensureDatabaseDirectory()
  if (!fs.existsSync(CONFIG.groupDatabasePath)) return []

  let parsed
  try {
    parsed = JSON.parse(fs.readFileSync(CONFIG.groupDatabasePath, 'utf8'))
  } catch (error) {
    // Jangan mengembalikan array kosong saat JSON rusak: itu bisa menimpa data lama.
    throw new Error(`Database grup tidak valid (${CONFIG.groupDatabasePath}): ${error.message}`)
  }

  if (!Array.isArray(parsed)) {
    throw new Error('Format database grup tidak valid: data utama harus berupa array.')
  }

  const normalized = parsed
    .map((item) => (typeof item === 'string' ? { jid: item } : item))
    .filter((item) => item && isGroupJid(item.jid))

  // Hilangkan duplikat tanpa mengubah urutan grup.
  return [...new Map(normalized.map((group) => [group.jid, {
    jid: group.jid,
    subject: String(group.subject || 'Grup WhatsApp'),
    addedAt: group.addedAt || null
  }])).values()]
}

function saveRegisteredGroups(groups) {
  ensureDatabaseDirectory()
  const temporaryPath = `${CONFIG.groupDatabasePath}.tmp`
  fs.writeFileSync(temporaryPath, JSON.stringify(groups, null, 2), 'utf8')
  fs.renameSync(temporaryPath, CONFIG.groupDatabasePath)
}

// ============================================================
// KONTAK / VCARD
// ============================================================
function escapeVCardText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
}

function createVCard(name, number) {
  const cleanNumber = normalizeNumber(number)
  const cleanName = escapeVCardText(name)

  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${cleanName}`,
    `TEL;TYPE=CELL;TYPE=VOICE;waid=${cleanNumber}:+${cleanNumber}`,
    'END:VCARD'
  ].join('\n')
}

async function sendContact(sock, jid, name, number) {
  const cleanNumber = normalizeNumber(number)

  if (!cleanNumber) {
    throw new Error('Nomor kontak tidak valid.')
  }

  const vcard = createVCard(name, cleanNumber)

  return sock.sendMessage(jid, {
    contacts: {
      displayName: name,
      contacts: [{ vcard }]
    }
  })
}

// ============================================================
// IZIN OWNER
// ============================================================
function isOwner(message, senderNumber) {
  const ownerNumber = normalizeNumber(CONFIG.allowedSender)
  return Boolean(message.key?.fromMe) ||
    Boolean(senderNumber && senderNumber === ownerNumber)
}

// Ambil JID pengirim berbasis nomor telepon (bukan LID) bila tersedia.
function resolveSenderJid(message) {
  const key = message.key || {}
  const inGroup = isGroupJid(key.remoteJid)
  const candidates = inGroup
    ? [key.participantAlt, key.participant]
    : [key.remoteJidAlt, key.remoteJid]
  return candidates.find(isPhoneJid) || ''
}

// ============================================================
// KUNCI TUGAS PANJANG (cegah join/broadcast berjalan bersamaan)
// ============================================================
let busyTask = null

async function runExclusive(sock, jid, taskName, task) {
  if (busyTask) {
    return sendText(sock, jid, `⏳ Bot masih menjalankan tugas: ${busyTask}. Tunggu sampai selesai.`)
  }
  busyTask = taskName
  try {
    return await task()
  } finally {
    busyTask = null
  }
}

// ============================================================
// MENU BOT
// ============================================================
function getMainMenu(startTime) {
  return buildCaption('MENU UTAMA', [
    '┏━━「 MENU BOT 」',
    '┃',
    '┃ 📌 .menu',
    '┃    Menampilkan menu bot',
    '┃',
    '┃ 📱 .savenomor',
    '┃    Menyimpan kontak pengirim',
    '┃',
    '┃ 📋 .grub',
    '┃    Menampilkan menu grub',
    '┃',
    '┗━━━━━━━━━━━━━━',
    ''
  ], startTime)
}

function getGroupMenu(startTime) {
  return buildCaption('MENU GRUB', [
    '┏━━「 MENU GRUB 」',
    '┃',
    '┃ 🔗 .joingrub',
    '┃    Bergabung ke grup dari daftar',
    '┃',
    '┃ ➕ .addgrub',
    '┃    Mendaftarkan grup saat ini',
    '┃',
    '┃ ➖ .delgrub',
    '┃    Menghapus grup dari database',
    '┃',
    '┃ 📋 .listgrub',
    '┃    Melihat daftar grup terdaftar',
    '┃',
    '┗━━━━━━━━━━━━━━',
    ''
  ], startTime)
}

// ============================================================
// PERINTAH JOINGRUB
// ============================================================
async function joinGroups(sock, jid) {
  let joined = 0
  let failed = 0
  const details = []

  await sendText(sock, jid, `🔗 Memproses ${GROUP_INVITE_LINKS.length} link grup. Mohon tunggu...`)

  for (const link of GROUP_INVITE_LINKS) {
    try {
      const inviteCode = extractInviteCode(link)

      if (!inviteCode) {
        failed++
        details.push(`❌ Link tidak valid: ${link}`)
        continue
      }

      await sock.groupAcceptInvite(inviteCode)
      joined++
      details.push(`✅ Berhasil memproses: ${link}`)
    } catch (error) {
      failed++
      details.push(`❌ Gagal memproses: ${link}`)
      console.error('Gagal bergabung ke grup:', error?.message || error)
    }

    await wait(CONFIG.groupJoinDelayMs)
  }

  const report = [
    '╭━━「 HASIL JOINGRUB 」',
    '',
    `┃ ✅ Berhasil : ${joined}`,
    `┃ ❌ Gagal : ${failed}`,
    `┃ 📊 Total : ${GROUP_INVITE_LINKS.length}`,
    '',
    'Gunakan daftar ini sebagai laporan proses.',
    '',
    CONFIG.footerText
  ].join('\n')

  await sendText(sock, jid, report)

  // Detail lengkap ditampilkan terpisah agar pesan utama tetap ringkas.
  if (details.length) {
    const chunkSize = 15
    for (let i = 0; i < details.length; i += chunkSize) {
      await sendText(sock, jid, details.slice(i, i + chunkSize).join('\n'))
    }
  }
}

// ============================================================
// PERINTAH ADDGRUB
// ============================================================
async function addCurrentGroup(sock, jid, groupName) {
  if (!isGroupJid(jid)) {
    return sendText(sock, jid, '❌ Perintah .addgrub hanya dapat digunakan di dalam grup.')
  }

  const groups = loadRegisteredGroups()
  const alreadyRegistered = groups.some((group) => group.jid === jid)

  if (alreadyRegistered) {
    return sendText(sock, jid, 'ℹ️ Grup ini sudah terdaftar di database bot.')
  }

  groups.push({
    jid,
    subject: String(groupName || 'Grup WhatsApp'),
    addedAt: new Date().toISOString()
  })

  saveRegisteredGroups(groups)

  return sendText(sock, jid, [
    '✅ GRUP BERHASIL DIDAFTARKAN',
    '',
    `Nama grup : ${groupName || 'Grup WhatsApp'}`,
    `Total grup terdaftar : ${groups.length}`,
    '',
    'Grup ini sekarang masuk ke database broadcast bot.',
    CONFIG.footerText
  ].join('\n'))
}

// ============================================================
// PERINTAH DELGRUB
// ============================================================
async function deleteCurrentGroup(sock, jid) {
  if (!isGroupJid(jid)) {
    return sendText(sock, jid, '❌ Perintah .delgrub hanya dapat digunakan di dalam grup.')
  }

  const groups = loadRegisteredGroups()
  const filtered = groups.filter((group) => group.jid !== jid)

  if (filtered.length === groups.length) {
    return sendText(sock, jid, 'ℹ️ Grup ini belum terdaftar di database.')
  }

  saveRegisteredGroups(filtered)

  return sendText(sock, jid, [
    '✅ GRUP BERHASIL DIHAPUS',
    '',
    `Sisa grup terdaftar : ${filtered.length}`,
    CONFIG.footerText
  ].join('\n'))
}

// ============================================================
// PERINTAH LISTGRUB
// ============================================================
async function listRegisteredGroups(sock, jid) {
  const groups = loadRegisteredGroups()

  if (!groups.length) {
    return sendText(sock, jid, '📭 Belum ada grup yang terdaftar. Gunakan .addgrub di dalam grup.')
  }

  const lines = [
    '╭━━「 DAFTAR GRUP 」',
    '',
    `Total grup: ${groups.length}`,
    ''
  ]

  groups.forEach((group, index) => {
    lines.push(`${index + 1}. ${group.subject}`)
    lines.push(`   ID: ${group.jid}`)
    lines.push('')
  })

  lines.push(CONFIG.footerText)

  for (const chunk of chunkByLines(lines.join('\n'), 3500)) {
    await sendText(sock, jid, chunk)
  }
}

// ============================================================
// PERINTAH SAVENOMOR
// ============================================================
async function saveSenderContact(sock, jid, senderNumber, contactName) {
  if (!senderNumber) {
    return sendText(sock, jid, '❌ Nomor pengirim tidak dapat dibaca (kemungkinan ID tersembunyi/LID).')
  }

  try {
    await sendContact(sock, jid, contactName, senderNumber)
    await sendText(sock, jid, `✅ Kontak berhasil dibuat.\nNama: ${contactName}\nNomor: ${senderNumber}`)
  } catch (error) {
    console.error('Gagal membuat kontak:', error?.message || error)
    await sendText(sock, jid, '❌ Kontak gagal dibuat. Periksa kembali nomor pengirim.')
  }
}

// ============================================================
// PERINTAH SENDMESSAGE
// ============================================================
async function broadcastMessage(sock, jid) {
  const text = `
ISI TEKS BROADCAST DI SINI
`.trim()

  if (!text) {
    return sendText(sock, jid, [
      '❌ TEKS BROADCAST BELUM DIISI',
      '',
      'Isi teks broadcast di dalam fungsi broadcastMessage, lalu jalankan ulang bot.'
    ].join('\n'))
  }

  if (text.length > CONFIG.maxBroadcastTextLength) {
    return sendText(sock, jid, `❌ Pesan terlalu panjang. Maksimal ${CONFIG.maxBroadcastTextLength} karakter.`)
  }

  const groups = loadRegisteredGroups()

  if (!groups.length) {
    return sendText(sock, jid, '📭 Database grup masih kosong. Daftarkan grup menggunakan .addgrub.')
  }

  await sendText(sock, jid, [
    '📢 BROADCAST DIMULAI',
    '',
    `Jumlah tujuan: ${groups.length}`,
    'Pesan akan dikirim secara bertahap.',
    '',
    'Mohon tunggu hingga laporan selesai.'
  ].join('\n'))

  let success = 0
  let failed = 0
  const failedGroups = []

  for (const group of groups) {
    try {
      await sock.sendMessage(group.jid, { text })
      success++
    } catch (error) {
      failed++
      failedGroups.push(group.subject || group.jid)
      console.error(`Gagal mengirim ke ${group.jid}:`, error?.message || error)
    }

    await wait(CONFIG.broadcastDelayMs)
  }

  const result = [
    '╭━━「 LAPORAN BROADCAST 」',
    '',
    `┃ 📊 Total tujuan : ${groups.length}`,
    `┃ ✅ Berhasil : ${success}`,
    `┃ ❌ Gagal : ${failed}`,
    '',
    '┗━━━━━━━━━━━━━━',
    CONFIG.footerText
  ]

  await sendText(sock, jid, result.join('\n'))

  if (failedGroups.length) {
    const failedText = [
      'DAFTAR GRUP YANG GAGAL:',
      '',
      ...failedGroups.map((name, index) => `${index + 1}. ${name}`)
    ].join('\n')

    for (const chunk of chunkByLines(failedText, 3500)) {
      await sendText(sock, jid, chunk)
    }
  }
}

// ============================================================
// HANDLER PESAN
// ============================================================
async function handleMessage(sock, message) {
  const startTime = Date.now()

  if (!message || !message.message) return
  if (message.key?.remoteJid === 'status@broadcast') return

  const jid = message.key?.remoteJid
  if (!jid) return

  const messageText = extractMessageText(message).trim()
  if (!messageText.startsWith('.')) return

  const inGroup = isGroupJid(jid)
  const senderJid = resolveSenderJid(message)
  const senderNumber = senderJid ? normalizeNumber(senderJid) : ''

  // Perintah bot hanya boleh digunakan oleh owner.
  if (!isOwner(message, senderNumber)) return

  const [command] = messageText.split(/\s+/)
  const commandName = command.toLowerCase()
  // Ambil argumen apa adanya agar baris baru / spasi pada pesan broadcast tidak hilang.
  const argumentText = messageText.slice(command.length).trim()

  // Jika owner mengetik di chat pribadi, pushName milik owner sendiri, bukan lawan bicara.
  const pushName = message.key?.fromMe && !inGroup
    ? ''
    : (message.pushName || '')

  try {
    switch (commandName) {
      case '.menu': {
        await sendMenu(sock, jid, getMainMenu(startTime))
        break
      }

      case '.grub': {
        await sendMenu(sock, jid, getGroupMenu(startTime))
        break
      }

      case '.joingrub': {
        await runExclusive(sock, jid, 'joingrub', () => joinGroups(sock, jid))
        break
      }

      case '.savenomor': {
        const name = pushName || `Kontak ${senderNumber || 'Baru'}`
        await saveSenderContact(sock, jid, senderNumber, name)
        break
      }

      case '.addgrub': {
        const groupMetadata = inGroup
          ? await sock.groupMetadata(jid).catch(() => null)
          : null

        await addCurrentGroup(sock, jid, groupMetadata?.subject || 'Grup WhatsApp')
        break
      }

      case '.delgrub': {
        await deleteCurrentGroup(sock, jid)
        break
      }

      case '.listgrub': {
        await listRegisteredGroups(sock, jid)
        break
      }

      case '.sendmessage': {
        await runExclusive(sock, jid, 'sendmessage', () => broadcastMessage(sock, jid))
        break
      }

      default:
        break
    }
  } catch (error) {
    console.error(`Error pada perintah ${commandName}:`, error?.stack || error)

    await sendText(
      sock,
      jid,
      `❌ Terjadi kesalahan saat menjalankan ${commandName}.\nPeriksa terminal/log bot untuk detailnya.`
    ).catch(() => {})
  }
}

// ============================================================
// KONEKSI WHATSAPP
// ============================================================
let reconnectTimer = null
let isStarting = false
let shouldReconnect = true
let currentSock = null

async function requestFixedPairingCode(sock, state) {
  if (state.requested || sock.authState.creds.registered) return
  state.requested = true

  try {
    await wait(CONFIG.pairingRequestDelayMs)

    const phone = normalizeNumber(CONFIG.phoneNumber)
    if (!phone) throw new Error('CONFIG.phoneNumber tidak valid.')

    // Baileys mendukung pairing code custom (argumen ke-2, tepat 8 karakter
    // huruf/angka). Tanpa ini WhatsApp membuat kode acak.
    const typedCode = normalizePairingCode(CONFIG.pairingCode)
    // Alfabet kode tautan WhatsApp tidak punya huruf O (dianggap angka 0).
    // PAIR_VARIANT=zero -> server dikirimi PLZZB0TS, tapi di HP tetap ketik PLZZBOTS.
    const wireCode = process.env.PAIR_VARIANT === 'zero' ? typedCode.replace(/O/g, '0') : typedCode
    console.log(`ℹ️  Nomor: ${phone} | kode yang dikirim ke server: ${wireCode}`)
    await sock.requestPairingCode(phone, wireCode)
    const shown = `${typedCode.slice(0, 4)}-${typedCode.slice(4)}`
    console.log(`🔑 Ketik di HP: ${shown}`)
    console.log('➡️  WhatsApp > Perangkat tertaut > Tautkan perangkat > Tautkan dengan nomor telepon.')
  } catch (error) {
    state.requested = false
    console.error('Gagal meminta pairing code:', error?.message || error)
  }
}

async function startBot() {
  if (isStarting) return
  isStarting = true

  try {
    const { state, saveCreds } = await useMultiFileAuthState(CONFIG.authDirectory)

    // Error 405 = WhatsApp menolak versi klien yang usang. Ambil versi terbaru.
    let version
    try {
      const latest = await fetchLatestBaileysVersion()
      version = latest.version
      console.log(`ℹ️  Memakai versi WhatsApp Web ${version.join('.')}`)
    } catch (error) {
      console.error('Gagal ambil versi terbaru, pakai bawaan Baileys:', error?.message || error)
    }

    const sock = makeWASocket({
      auth: state,
      logger,
      printQRInTerminal: false,
      ...(version ? { version } : {}),
      // Pairing code butuh nama browser yang valid (Chrome di Ubuntu).
      browser: Browsers.ubuntu('Chrome'),
      markOnlineOnConnect: false,
      syncFullHistory: false
    })

    currentSock = sock
    const pairingState = { requested: false }

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('messages.upsert', ({ messages, type }) => {
      if (type !== 'notify') return
      for (const message of messages) {
        handleMessage(sock, message).catch((error) => {
          console.error('Error handler pesan:', error?.stack || error)
        })
      }
    })

    sock.ev.on('connection.update', (update) => {
      const { connection, lastDisconnect, qr } = update

      // Pairing code harus diminta saat koneksi mulai dibuat. Menunggu event
      // qr dapat membuat request terlambat atau tidak pernah terpanggil pada
      // beberapa versi Baileys.
      if (connection === 'connecting' && !sock.authState.creds.registered) {
        requestFixedPairingCode(sock, pairingState)
      }

      if (connection === 'connecting') {
        console.log('🔄 Menghubungkan ke WhatsApp...')
      }

      if (connection === 'open') {
        console.log('✅ Bot berhasil terhubung ke WhatsApp.')
        console.log(`🤖 ${CONFIG.botName} ${CONFIG.botVersion}`)
      }

      if (connection === 'close') {
        pairingState.requested = false

        const statusCode = lastDisconnect?.error?.output?.statusCode
        const loggedOut = statusCode === DisconnectReason.loggedOut
        const replaced = statusCode === DisconnectReason.connectionReplaced

        console.log(`⚠️ Koneksi WhatsApp terputus (kode: ${statusCode ?? 'tidak diketahui'}).`)

        if (statusCode === 405) {
          console.log('ℹ️  Kode 405: jalankan "npm i baileys@latest", hapus auth_info, lalu coba lagi.')
        }

        if (loggedOut) {
          shouldReconnect = false
          console.log('❌ Sesi telah logout. Hapus folder auth_info dan hubungkan ulang.')
          return
        }

        if (replaced) {
          shouldReconnect = false
          console.log('❌ Sesi digantikan oleh koneksi lain. Tutup sesi lain lalu jalankan ulang bot.')
          return
        }

        if (shouldReconnect && !reconnectTimer) {
          console.log(`🔄 Mencoba menghubungkan ulang dalam ${CONFIG.reconnectDelayMs / 1000} detik...`)

          reconnectTimer = setTimeout(() => {
            reconnectTimer = null
            startBot().catch((error) => {
              console.error('Gagal memulai ulang bot:', error?.message || error)
            })
          }, CONFIG.reconnectDelayMs)
        }
      }
    })
  } catch (error) {
    console.error('Gagal memulai bot:', error?.stack || error)

    // Jadwalkan ulang bila start gagal sebelum socket terbentuk.
    if (shouldReconnect && !reconnectTimer) {
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null
        startBot().catch(() => {})
      }, CONFIG.reconnectDelayMs)
    }
  } finally {
    isStarting = false
  }
}

// ============================================================
// PENANGANAN PROSES
// ============================================================
function shutdown(signal) {
  console.log(`\n🛑 Menerima ${signal}, menghentikan bot...`)
  shouldReconnect = false
  if (reconnectTimer) clearTimeout(reconnectTimer)
  try { currentSock?.end(undefined) } catch {}
  setTimeout(() => process.exit(0), 500)
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason)
})
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error)
})

// Validasi pairing code saat startup supaya salah konfigurasi langsung ketahuan.
try {
  normalizePairingCode(CONFIG.pairingCode)
} catch (error) {
  console.error(`❌ ${error.message}`)
  process.exit(1)
}

startBot().catch((error) => {
  console.error('Gagal menjalankan bot:', error?.stack || error)
})
