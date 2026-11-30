import makeWASocket, { DisconnectReason, useMultiFileAuthState } from 'baileys'
import P from 'pino'
import fs from 'node:fs'
import path from 'node:path'

// ============================================================
// KONFIGURASI UTAMA
// ============================================================
const CONFIG = {
  phoneNumber: '6285788995899',
  allowedSender: '6285788995899',
  pairingCode: 'PLZZBOTS',
  botVersion: 'v1.1.0',
  botName: 'PLUZZBOTS MD',
  footerText: 'Pluzzbots MD 🤖',
  menuImagePath: './background/background.jpg',
  authDirectory: './auth_info',
  groupDatabasePath: './database/grub.json',
  reconnectDelayMs: 5000,
  pairingRequestDelayMs: 3000,
  groupJoinDelayMs: 2500,
  broadcastDelayMs: 3500,
  maxBroadcastTextLength: 4000
}

const GROUP_INVITE_LINKS = [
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

function safeFileName(value) {
  return String(value || 'grup')
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80) || 'grup'
}

function extractInviteCode(link) {
  try {
    const url = new URL(link)
    return url.pathname.split('/').filter(Boolean).pop() || ''
  } catch {
    return ''
  }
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
    .map((item) => typeof item === 'string' ? { jid: item } : item)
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
    '┃ 🔗 .joingrub',
    '┃    Bergabung ke grup dari daftar',
    '┃',
    '┃ 📱 .savenomor',
    '┃    Menyimpan kontak pengirim',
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
    '┃ 📢 .sendmessage',
    '┃    Mengirim pesan ke grup terdaftar',
    '┃',
    '┗━━━━━━━━━━━━━━',
    '',
    'Ketik perintah sesuai kebutuhan.',
    'Gunakan bot dengan bijak dan hindari spam.'
  ], startTime)
}

// ============================================================
// PERINTAH JOINGRUB
// ============================================================
async function joinGroups(sock, jid) {
  let joined = 0
  let failed = 0
  const details = []

  for (const link of GROUP_INVITE_LINKS) {
    try {
      const inviteCode = extractInviteCode(link)

      if (!inviteCode) {
        failed++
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

  const fullText = lines.join('\n')
  const maxLength = 3500

  for (let i = 0; i < fullText.length; i += maxLength) {
    await sendText(sock, jid, fullText.slice(i, i + maxLength))
  }
}

// ============================================================
// PERINTAH SAVENOMOR
// ============================================================
async function saveSenderContact(sock, jid, senderNumber, pushName) {
  if (!senderNumber) {
    return sendText(sock, jid, '❌ Nomor pengirim tidak dapat dibaca.')
  }

  const contactName = pushName || `Kontak ${senderNumber}`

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
async function broadcastMessage(sock, jid, messageText) {
  const text = String(messageText || '').trim()

  if (!text) {
    return sendText(sock, jid, [
      '❌ FORMAT PERINTAH SALAH',
      '',
      'Cara penggunaan:',
      '.sendmessage isi pesan yang ingin dikirim',
      '',
      'Contoh:',
      '.sendmessage Halo semuanya, ada informasi penting.'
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
    await sendText(sock, jid, [
      'DAFTAR GRUP YANG GAGAL:',
      '',
      ...failedGroups.map((name, index) => `${index + 1}. ${name}`)
    ].join('\n'))
  }
}
// ============================================================
// HANDLER PESAN
// ============================================================
async function handleMessage(sock, message) {
  if (!message || !message.message) return
  if (message.key?.remoteJid === 'status@broadcast') return

  const jid = message.key?.remoteJid
  if (!jid) return

  const messageText = extractMessageText(message).trim()
  if (!messageText.startsWith('.')) return

  const senderJid = message.key?.participant || message.key?.remoteJid || ''
  const senderNumber = normalizeNumber(senderJid)
  const pushName = message.pushName || 'Pengguna'

  const [command, ...args] = messageText.split(/\s+/)
  const commandName = command.toLowerCase()
  const argumentText = args.join(' ').trim()

  // Perintah bot hanya boleh digunakan oleh owner.
  if (!isOwner(message, senderNumber)) {
    return
  }

  try {
    switch (commandName) {
      case '.menu': {
        const startTime = Date.now()
        const menu = getMainMenu(startTime)
        await sendMenu(sock, jid, menu)
        break
      }

      case '.joingrub': {
        await joinGroups(sock, jid)
        break
      }

      case '.savenomor': {
        await saveSenderContact(sock, jid, senderNumber, pushName)
        break
      }

      case '.addgrub': {
        const groupMetadata = isGroupJid(jid)
          ? await sock.groupMetadata(jid).catch(() => null)
          : null

        await addCurrentGroup(
          sock,
          jid,
          groupMetadata?.subject || 'Grup WhatsApp'
        )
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
        await broadcastMessage(sock, jid, argumentText)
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

async function startBot() {
  if (isStarting) return
  isStarting = true

  try {
    const { state, saveCreds } = await useMultiFileAuthState(CONFIG.authDirectory)

    const sock = makeWASocket({
      auth: state,
      logger,
      printQRInTerminal: false,
      browser: [CONFIG.botName, 'Chrome', '1.0.0'],
      markOnlineOnConnect: false,
      syncFullHistory: false
    })

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect } = update

      if (connection === 'connecting') {
        console.log('🔄 Menghubungkan ke WhatsApp...')
      }

      if (connection === 'open') {
        console.log('✅ Bot berhasil terhubung ke WhatsApp.')
        console.log(`🤖 ${CONFIG.botName} ${CONFIG.botVersion}`)
        isStarting = false
      }

      if (connection === 'close') {
        isStarting = false

        const statusCode = lastDisconnect?.error?.output?.statusCode
        const loggedOut = statusCode === DisconnectReason.loggedOut

        console.log('⚠️ Koneksi WhatsApp terputus.')

        if (loggedOut) {
          shouldReconnect = false
          console.log('❌ Sesi telah logout. Hapus folder auth_info dan hubungkan ulang.')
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

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return

      for (const message of messages) {
        if (!message?.message) continue

        // Abaikan pesan dari akun lain, kecuali pesan dari bot sendiri.
        const senderJid = message.key?.participant || message.key?.remoteJid || ''
        const senderNumber = normalizeNumber(senderJid)
        const ownerNumber = normalizeNumber(CONFIG.allowedSender)

        if (!message.key?.fromMe && senderNumber !== ownerNumber) {
          continue
        }

        await handleMessage(sock, message)
      }
    })

    // Minta pairing code jika belum ada sesi login.
    if (!state.creds.registered) {
      await wait(CONFIG.pairingRequestDelayMs)

      try {
        const pairingCode = await sock.requestPairingCode(CONFIG.phoneNumber)
        console.log('====================================')
        console.log('KODE PAIRING WHATSAPP:')
        console.log(pairingCode)
        console.log('====================================')
        console.log('Masukkan kode tersebut di WhatsApp pada perangkat tertaut.')
      } catch (error) {
        console.error('Gagal meminta pairing code:', error?.message || error)
      }
    }
  } catch (error) {
    isStarting = false
    console.error('❌ Gagal menjalankan bot:', error?.stack || error)

    if (shouldReconnect && !reconnectTimer) {
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null
        startBot().catch((retryError) => {
          console.error('Gagal mencoba ulang:', retryError?.message || retryError)
        })
      }, CONFIG.reconnectDelayMs)
    }
  }
}

// ============================================================
// PENANGANAN PROSES
// ============================================================
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error?.stack || error)
})

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason)
})

process.on('SIGINT', () => {
  console.log('\n🛑 Bot dihentikan oleh pengguna.')
  shouldReconnect = false

  if (reconnectTimer) {
    clearTimeout(reconnectTimer)
    reconnectTimer = null
  }

  process.exit(0)
})

process.on('SIGTERM', () => {
  console.log('\n🛑 Bot menerima sinyal penghentian.')
  shouldReconnect = false

  if (reconnectTimer) {
    clearTimeout(reconnectTimer)
    reconnectTimer = null
  }

  process.exit(0)
})

// ============================================================
// JALANKAN BOT
// ============================================================
console.clear()
console.log('====================================')
console.log(`🤖 ${CONFIG.botName}`)
console.log(`📦 Versi: ${CONFIG.botVersion}`)
console.log('🚀 Memulai sistem bot...')
console.log('====================================')

startBot().catch((error) => {
  console.error('Gagal menjalankan aplikasi:', error?.stack || error)
})