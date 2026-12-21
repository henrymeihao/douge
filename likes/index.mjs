// SPDX-License-Identifier: LicenseRef-MITNC-1.0
import { DurableObject } from 'cloudflare:workers'

export class Likes extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env)
    this.sql = ctx.storage.sql
    this.sql.exec('CREATE TABLE IF NOT EXISTS likes (id INTEGER PRIMARY KEY, total INTEGER NOT NULL)')
    this.sql.exec('INSERT OR IGNORE INTO likes VALUES (1, 0)')
  }
  count(delta) {
    if (delta) {
      return this.sql.exec('UPDATE likes SET total = total + ? WHERE id = 1 RETURNING total', delta).one().total
    }
    return this.sql.exec('SELECT total FROM likes WHERE id = 1').one().total
  }
}

export default {
  async fetch(request, env) {
    const testing = env.COUNTER === 'verification'
    const origin = testing ? 'http://127.0.0.1:8364' : 'https://henrymeihao.github.io'
    const headers = {
      'Access-Control-Allow-Origin': origin,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    }
    const { pathname, searchParams } = new URL(request.url)
    const reject = status => new Response(null, { status, headers })
    if (pathname !== '/likes') return reject(404)
    let delta = 0
    if (request.method === 'POST') {
      if (request.headers.get('Origin') !== origin) return reject(403)
      const n = searchParams.get('n')
      if (!/^(?:[1-9]|10)$/.test(n)) return reject(400)
      const key = request.headers.get('CF-Connecting-IP') || 'unknown'
      if (!(await env.LIMIT.limit({ key })).success) return reject(429)
      delta = Number(n)
    } else if (request.method !== 'GET') return reject(405)
    const counter = env.LIKES.getByName(testing ? 'verification' : 'douge')
    return Response.json({ total: await counter.count(delta) }, { headers })
  }
}
