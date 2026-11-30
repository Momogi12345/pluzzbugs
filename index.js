import makeWASocket, { DisconnectReason, useMultiFileAuthState } from 'baileys'
import P from 'pino'
import fs from 'fs'

// ========================= KONFIGURASI =========================
const CONFIG = {
  phoneNumber: '6285788995899',
  allowedSender: '6285788995899',
  pairingCode: 'PLZZBOTS',
  botVersion: 'v1.0.0',
  footerText: 'Pluzzbots MD 🤖',
  menuSourceUrl: 'https://pluzzMD',
  menuImagePath: 'background/background.jpg',
  reconnectDelayMs: 5000,
  pairingRequestDelayMs: 3000,
  groupJoinDelayMs: 2000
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

// Gambar menu dimuat dengan aman: kalau filenya tidak ada, bot tetap jalan
// (hanya saja menu akan dikirim sebagai teks biasa, bukan gambar).
let menuImage = null
try {
  menuImage = fs.readFileSync(CONFIG.menuImagePath)
} catch (error) {
  console.warn(`Gagal memuat gambar menu dari "${CONFIG.menuImagePath}": ${error?.message || error}`)
}

// ========================= UTIL =========================

function formatWaktu() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta'
  }).formatToParts(new Date())

  const value = {}
  for (const part of parts) value[part.type] = part.value

  return `${value.day}.${value.month}.${value.year} | ${value.hour}.${value.minute} WIB`
}

function buildInfoBlock(startTime) {
  const pingMs = Date.now() - startTime
  return [
    '📊 INFORMASI',
    `  • Versi  : ${CONFIG.botVersion}`,
    `  • Ping   : ${pingMs}ms`,
    `  • Waktu  : ${formatWaktu()}`
  ]
}

function buildCaption(title, sections, startTime) {
  return [
    `「 ${title} 」`,
    '',
    ...sections,
    '',
    ...buildInfoBlock(startTime),
    '',
    CONFIG.footerText
  ].join('\n')
}

async function sendBotMessage(sock, jid, text) {
  if (menuImage) {
    try {
      await sock.sendMessage(jid, { image: menuImage, caption: text })
      return
    } catch (error) {
      console.error('Gagal mengirim pesan bergambar, beralih ke teks biasa:', error?.message || error)
    }
  }

  await sock.sendMessage(jid, { text })
}

function extractMessageText(message) {
  return (
    message.message?.conversation ||
    message.message?.extendedTextMessage?.text ||
    message.message?.imageMessage?.caption ||
    message.message?.videoMessage?.caption ||
    ''
  )
}

function extractInviteCode(link) {
  return link.split('/').pop().split('?')[0]
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function escapeVCardText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
}

function participantToPhoneNumber(participant) {
  const jid = participant?.id || participant
  const number = String(jid || '').split('@')[0].split(':')[0].replace(/\D/g, '')
  return number.length >= 5 ? number : null
}

function buildVCard(participants) {
  const cards = participants
    .map((participant, index) => {
      const phoneNumber = participantToPhoneNumber(participant)
      if (!phoneNumber) return null

      const name = participant?.name || participant?.notify || `Anggota Grup ${index + 1}`
      return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${escapeVCardText(name)};;;;`,
        `FN:${escapeVCardText(name)}`,
        `TEL;TYPE=CELL:+${phoneNumber}`,
        'END:VCARD'
      ].join('\r\n')
    })
    .filter(Boolean)

  return cards.length ? `${cards.join('\r\n')}\r\n` : ''
}

// ========================= HANDLER COMMAND =========================

async function handleMenu(sock, jid, startTime) {
  const caption = buildCaption('PLUZZBOTS MENU', [
    '📜 DAFTAR PERINTAH',
    '  • Tampilkan menu       : .menu',
    '  • Gabung grup otomatis : .joingrub',
    '  • Simpan nomor grup    : .savenomor (khusus grup)'
  ], startTime)

  await sendBotMessage(sock, jid, caption)
}

async function handleJoinGroups(sock, jid, startTime) {
  await sendBotMessage(
    sock,
    jid,
    `⏳ Mencoba bergabung ke ${GROUP_INVITE_LINKS.length} grup, mohon tunggu...`
  )

  let joined = 0
  let failed = 0

  for (const link of GROUP_INVITE_LINKS) {
    try {
      const inviteCode = extractInviteCode(link)
      await sock.groupAcceptInvite(inviteCode)
      joined++
    } catch (error) {
      failed++
      console.error(`Gagal bergabung ke grup (${link}):`, error?.message || error)
    }

    await delay(CONFIG.groupJoinDelayMs)
  }

  const caption = buildCaption('PLUZZBOTS JOINGRUB', [
    '📋 HASIL',
    `  • Berhasil bergabung : ${joined} grup`,
    `  • Gagal bergabung    : ${failed} grup`
  ], startTime)

  await sendBotMessage(sock, jid, caption)
}

async function handleSaveNumbers(sock, jid, startTime) {
  if (!jid.endsWith('@g.us')) {
    await sendBotMessage(sock, jid, buildCaption('PLUZZBOTS ERROR', [
      '❌ PERINTAH DITOLAK',
      '  • .savenomor wajib diketik di dalam grup'
    ], startTime))
    return
  }

  const groupMetadata = await sock.groupMetadata(jid)
  const vCard = buildVCard(groupMetadata.participants || [])

  if (!vCard) {
    await sendBotMessage(sock, jid, buildCaption('PLUZZBOTS ERROR', [
      '❌ Tidak menemukan nomor anggota yang bisa disimpan'
    ], startTime))
    return
  }

  const filePath = `./nomor-${Date.now()}.vcf`
  try {
    fs.writeFileSync(filePath, vCard, 'utf8')
    await sock.sendMessage(jid, {
      document: { url: filePath },
      mimetype: 'text/vcard',
      fileName: `nomor-${groupMetadata.subject || 'grup'}.vcf`,
      caption: buildCaption('PLUZZBOTS SAVENOMOR', [
        '✅ File kontak grup berhasil dibuat',
        `  • Jumlah nomor        : ${vCard.match(/BEGIN:VCARD/g)?.length || 0}`,
        '  • Unduh lalu impor file .vcf ke kontak perangkat'
      ], startTime)
    })
  } finally {
    try {
      fs.unlinkSync(filePath)
    } catch (error) {
      console.error('Gagal menghapus file kontak sementara:', error?.message || error)
    }
  }
}

async function handleUnknownCommand(sock, jid, startTime) {
  const caption = buildCaption('PLUZZBOTS ERROR', [
    '❌ ERROR',
    '  • Perintah tidak dikenal, ketik .menu untuk melihat daftar perintah'
  ], startTime)

  await sendBotMessage(sock, jid, caption)
}

const COMMAND_HANDLERS = {
  menu: handleMenu,
  joingrub: handleJoinGroups,
  savenomor: handleSaveNumbers
}

// ========================= BOT =========================

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('./auth_info')

  let pairingCodeRequested = false

  const sock = makeWASocket({
    auth: state,
    logger,
    printQRInTerminal: false
  })

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update

    if (
      !state.creds.registered &&
      !pairingCodeRequested &&
      (connection === 'connecting' || qr)
    ) {
      pairingCodeRequested = true

      try {
        await delay(CONFIG.pairingRequestDelayMs)

        const code = await sock.requestPairingCode(CONFIG.phoneNumber, CONFIG.pairingCode)

        console.log(`\nKode pairing: ${code}`)
        console.log('Buka WhatsApp > Perangkat tertaut > Tautkan perangkat > Tautkan dengan nomor telepon\n')
      } catch (error) {
        pairingCodeRequested = false
        console.error('Gagal meminta kode pairing:', error?.message || error)
      }
    }

    if (connection === 'open') {
      console.log('Bot berhasil terhubung ke WhatsApp.')
    }

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode

      if (statusCode === DisconnectReason.loggedOut) {
        console.error('Sesi telah logout. Hapus folder auth_info lalu jalankan ulang bot.')
        return
      }

      console.error(`Koneksi terputus. Mencoba menyambung ulang dalam ${CONFIG.reconnectDelayMs / 1000} detik...`)
      setTimeout(() => startBot(), CONFIG.reconnectDelayMs)
    }
  })

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return

    for (const message of messages) {
      if (!message.message) continue

      const remoteJid = message.key.remoteJid || ''
      const senderJid = message.key.participant || remoteJid
      const senderNumber = senderJid.split('@')[0]

      if (!message.key.fromMe && senderNumber !== CONFIG.allowedSender) continue

      const input = extractMessageText(message).trim()
      if (!input.startsWith('.')) continue

      const [rawCommand] = input.slice(1).trim().split(/\s+/)
      const command = rawCommand?.toLowerCase()
      const startTime = Date.now()

      const handler = COMMAND_HANDLERS[command] || handleUnknownCommand

      try {
        await handler(sock, remoteJid, startTime)
      } catch (error) {
        console.error(`Gagal menjalankan perintah ".${command}":`, error?.message || error)
      }
    }
  })
}

startBot().catch((error) => {
  console.error('Bot gagal dijalankan:', error)
})
