import { setImmediate } from 'node:timers/promises'
import test from 'ava'
import { cleanup, render } from 'ink-testing-library'
import React from 'react'
import App from '../app.js'

test.afterEach.always(cleanup)

async function startApp() {
  const { lastFrame, stdin } = render(<App />)
  // Let Ink attach the input handler before sending each key.
  await setImmediate()
  const press = async (key: string) => {
    stdin.write(key)
    await setImmediate()
  }

  return { lastFrame, press }
}

test.serial('the terminal menu still offers quit', async (t) => {
  const { lastFrame, press } = await startApp()
  t.snapshot(lastFrame())
  t.true(lastFrame()?.includes('Quit (q)'))

  await press('q')
  t.is(lastFrame()?.trim(), '')
})

test.serial('q still quits a terminal game', async (t) => {
  const { lastFrame, press } = await startApp()
  await press('s')
  t.true(lastFrame()?.includes('Your Hand'))
  t.true(lastFrame()?.includes('Q to quit'))

  await press('q')
  t.is(lastFrame()?.trim(), '')
})

test.serial('q leaves the browser menu and game interactive', async (t) => {
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} })
  t.teardown(() => {
    Reflect.deleteProperty(globalThis, 'window')
  })

  const { lastFrame, press } = await startApp()

  await press('q')
  await press('h')
  t.true(lastFrame()?.includes('How to Play'))
  t.false(lastFrame()?.includes('Quit (q)'))
  t.false(lastFrame()?.includes('Q to quit'))

  await press('s')
  t.true(lastFrame()?.includes('Your Hand'))
  t.false(lastFrame()?.includes('Q to quit'))
  await press('q')
  await press('\t')
  t.true(lastFrame()?.includes('Win Rate'))
})
