import {getStore} from '@netlify/blobs'
import {addSamples} from '../interactive-samples'
import {persistence} from './persistence.mjs'
const bucket = () => getStore({name:'tofu-interactive', consistency:'strong'})
const adapter = () => persistence(bucket(), state => {addSamples(state); return state})
export const put = bytes => adapter().put(bytes)
export const get = id => adapter().get(id)
export const transaction = (...args) => adapter().transaction(...args)
export const revision = async () => (await bucket().getMetadata('workspace'))?.etag ?? 'empty'
