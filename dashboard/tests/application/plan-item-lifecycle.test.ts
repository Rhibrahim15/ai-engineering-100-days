import test from 'node:test'
import assert from 'node:assert/strict'
import { accountId,membershipId,planItemId,workspaceId } from '../../src/domain/models/ids.ts'
import { parseUtcTimestamp } from '../../src/domain/models/workspace.ts'
import { parsePlanItem } from '../../src/domain/validation/plan-item-validation.ts'
import { startPlanItem,completePlanItem,cancelPlanItem } from '../../src/application/use-cases/plan-item-actions.ts'
import type { Clock } from '../../src/application/ports/clock.ts'
import type { UnitOfWork } from '../../src/application/ports/workspace-access.ts'
import type { PlanItem } from '../../src/domain/models/plan-item.ts'
const account=accountId('account-001'),workspace=workspaceId('workspace-001'),itemId=planItemId('plan-001')
const timestamp=parseUtcTimestamp('2026-12-03T08:00:00.000Z'),later=parseUtcTimestamp('2026-12-03T09:00:00.000Z')
const context={principal:{accountId:account},correlationId:'lifecycle-test'}
const item=parsePlanItem({id:itemId,workspaceId:workspace,createdByAccountId:account,title:'Study TypeScript',description:null,status:'planned',dueAt:null,completedAt:null,createdAt:timestamp,updatedAt:timestamp})
const clock:Clock={now:()=>later}
interface Options{role?:'owner'|'admin'|'member';accessAllowed?:boolean;conflict?:boolean}
function makeUow(current:PlanItem=item,options:Options={}):UnitOfWork{
 const role=options.role??'owner',owner=role==='owner'?account:accountId('account-owner')
 return {
  workspaceAccess:{findForAccount:async()=>options.accessAllowed===false?null:({workspace:{id:workspace,ownerAccountId:owner,name:'Test workspace',status:'active',createdAt:timestamp,updatedAt:timestamp},membership:{id:membershipId('membership-001'),workspaceId:workspace,accountId:account,role,status:'active',createdAt:timestamp}})},
  execute:async(scope,operation)=>operation({planItems:{
   create:async()=>current,
   list:async()=>current.workspaceId===scope.workspaceId?[current]:[],
   findById:async id=>current.id===id&&current.workspaceId===scope.workspaceId?current:null,
   updateIfUnchanged:async({planItemId,expectedUpdatedAt,nextItem})=>current.workspaceId!==scope.workspaceId||current.id!==planItemId?{updated:false,reason:'not_found'}:options.conflict||current.updatedAt!==expectedUpdatedAt?{updated:false,reason:'conflict'}:{updated:true,item:nextItem}
  }})
 }
}
test('starts a planned item',async()=>{const r=await startPlanItem(context,workspace,itemId,timestamp,makeUow(),clock);assert.equal(r.updated,true);if(r.updated){assert.equal(r.item.status,'in_progress');assert.equal(r.item.updatedAt,later)}})
test('completes an in-progress item with server time',async()=>{const r=await completePlanItem(context,workspace,itemId,timestamp,makeUow({...item,status:'in_progress'}),clock);assert.equal(r.updated,true);if(r.updated){assert.equal(r.item.status,'completed');assert.equal(r.item.completedAt,later)}})
test('rejects completing a planned item',async()=>assert.deepEqual(await completePlanItem(context,workspace,itemId,timestamp,makeUow(),clock),{updated:false,reason:'invalid_transition'}))
test('cancels a planned item',async()=>{const r=await cancelPlanItem(context,workspace,itemId,timestamp,makeUow(),clock);assert.equal(r.updated,true);if(r.updated)assert.equal(r.item.status,'cancelled')})
test('rejects a stale update version',async()=>{const stale=parseUtcTimestamp('2026-12-03T07:30:00.000Z');assert.deepEqual(await startPlanItem(context,workspace,itemId,stale,makeUow(),clock),{updated:false,reason:'conflict'})})
test('rejects repository concurrency conflicts',async()=>assert.deepEqual(await startPlanItem(context,workspace,itemId,timestamp,makeUow(item,{conflict:true}),clock),{updated:false,reason:'conflict'}))
test('denies a member from managing another account item',async()=>{const other:PlanItem={...item,createdByAccountId:accountId('account-other')};assert.deepEqual(await startPlanItem(context,workspace,itemId,timestamp,makeUow(other,{role:'member'}),clock),{updated:false,reason:'forbidden'})})
test('allows a member to manage their own item',async()=>{const r=await startPlanItem(context,workspace,itemId,timestamp,makeUow(item,{role:'member'}),clock);assert.equal(r.updated,true);if(r.updated){assert.equal(r.item.status,'in_progress');assert.equal(r.item.createdByAccountId,account)}})
test('allows an administrator to manage another account item',async()=>{const other:PlanItem={...item,createdByAccountId:accountId('account-other')};const r=await startPlanItem(context,workspace,itemId,timestamp,makeUow(other,{role:'admin'}),clock);assert.equal(r.updated,true)})
test('denies mutation when workspace access is missing',async()=>assert.deepEqual(await startPlanItem(context,workspace,itemId,timestamp,makeUow(item,{accessAllowed:false}),clock),{updated:false,reason:'not_authorized'}))
test('rejects invalid timestamps supplied as concurrency tokens',async()=>assert.deepEqual(await startPlanItem(context,workspace,itemId,'not-a-timestamp',makeUow(),clock),{updated:false,reason:'invalid_input'}))
