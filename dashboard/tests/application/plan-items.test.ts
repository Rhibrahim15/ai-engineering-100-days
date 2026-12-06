import test from 'node:test'
import assert from 'node:assert/strict'
import { accountId, workspaceId } from '../../src/domain/models/ids.ts'
import type { UnitOfWork } from '../../src/application/ports/workspace-access.ts'
import type { PlanItem } from '../../src/domain/models/plan-item.ts'
import { parsePlanItem } from '../../src/domain/validation/plan-item-validation.ts'
import { parseWorkspace, parseWorkspaceMembership } from '../../src/domain/validation/workspace-validation.ts'
import { createPlanItem } from '../../src/application/use-cases/create-plan-item.ts'
import { listPlanItems } from '../../src/application/use-cases/list-plan-items.ts'
const account=accountId('account-001'),workspace=workspaceId('workspace-001')
const context={principal:{accountId:account},correlationId:'test-correlation-001'}
const fixedTimestamp='2026-12-02T08:00:00.000Z'
const workspaceRecord=parseWorkspace({id:workspace,ownerAccountId:account,name:'My Workspace',status:'active',createdAt:fixedTimestamp,updatedAt:fixedTimestamp})
const membershipRecord=parseWorkspaceMembership({id:'membership-001',workspaceId:workspace,accountId:account,role:'owner',status:'active',createdAt:fixedTimestamp})
const storedItem=parsePlanItem({id:'plan-001',workspaceId:workspace,createdByAccountId:account,title:'Study TypeScript',description:null,status:'planned',dueAt:null,completedAt:null,createdAt:fixedTimestamp,updatedAt:fixedTimestamp})
interface Options{accessAllowed?:boolean;authorizationWorkspaceId?:string;authorizationAccountId?:string;createdItemWorkspaceId?:string;createdItemAccountId?:string;items?:readonly PlanItem[];returnWrongWorkspaceItem?:boolean}
function makeUow(options:Options={}){
 const created:PlanItem[]=[]
 const uow:UnitOfWork={
  workspaceAccess:{findForAccount:async()=>{
   if(options.accessAllowed===false)return null
   const wid=workspaceId(options.authorizationWorkspaceId??workspace)
   return {workspace:{...workspaceRecord,id:wid},membership:{...membershipRecord,workspaceId:wid,accountId:accountId(options.authorizationAccountId??account)}}
  }},
  execute:async(scope,operation)=>operation({planItems:{
   create:async input=>{const item=parsePlanItem({...input,id:`plan-${created.length+1}`,workspaceId:options.createdItemWorkspaceId??scope.workspaceId,createdByAccountId:options.createdItemAccountId??scope.accountId,status:'planned',completedAt:null,createdAt:fixedTimestamp,updatedAt:fixedTimestamp});created.push(item);return item},
   list:async()=>options.returnWrongWorkspaceItem?[parsePlanItem({...storedItem,workspaceId:'workspace-other'})]:(options.items??[]).filter(i=>i.workspaceId===scope.workspaceId),
   findById:async id=>storedItem.id===id&&storedItem.workspaceId===scope.workspaceId?storedItem:null,
   updateIfUnchanged:async()=>({updated:false,reason:'not_found'})
  }})
 }
 return {uow,created}
}
test('creates a PlanItem using the authenticated account',async()=>{const {uow,created}=makeUow();const r=await createPlanItem(context,workspace,{title:'Learn database design'},uow);assert.equal(r.created,true);assert.equal(created.length,1);assert.equal(created[0].createdByAccountId,account);assert.equal(created[0].workspaceId,workspace)})
test('normalizes the title and description',async()=>{const {uow,created}=makeUow();await createPlanItem(context,workspace,{title:'  Learn Go  ',description:'  Study interfaces  '},uow);assert.equal(created[0].title,'Learn Go');assert.equal(created[0].description,'Study interfaces')})
test('rejects an invalid title',async()=>{const {uow,created}=makeUow();assert.deepEqual(await createPlanItem(context,workspace,{title:'AB'},uow),{created:false,reason:'invalid_input'});assert.equal(created.length,0)})
test('rejects an invalid due date',async()=>{const {uow}=makeUow();assert.deepEqual(await createPlanItem(context,workspace,{title:'Study Go',dueAt:'not-a-date'},uow),{created:false,reason:'invalid_input'})})
test('rejects creation when execution context is missing',async()=>{const {uow,created}=makeUow();assert.deepEqual(await createPlanItem(null,workspace,{title:'Study Go'},uow),{created:false,reason:'unauthenticated'});assert.equal(created.length,0)})
test('rejects creation when workspace access is denied',async()=>{const {uow,created}=makeUow({accessAllowed:false});assert.deepEqual(await createPlanItem(context,workspace,{title:'Study Go'},uow),{created:false,reason:'not_authorized'});assert.equal(created.length,0)})
test('rejects repository creation results from another workspace',async()=>{const {uow}=makeUow({createdItemWorkspaceId:'workspace-other'});await assert.rejects(createPlanItem(context,workspace,{title:'Study Go'},uow),/invalid scope/i)})
test('rejects repository creation results from another account',async()=>{const {uow}=makeUow({createdItemAccountId:'account-other'});await assert.rejects(createPlanItem(context,workspace,{title:'Study Go'},uow),/invalid scope/i)})
test('lists authorized workspace items',async()=>{const {uow}=makeUow({items:[storedItem]});const r=await listPlanItems(context,workspace,uow);assert.equal(r.listed,true);if(r.listed){assert.equal(r.items.length,1);assert.equal(r.items[0].id,storedItem.id)}})
test('denies listing when workspace access is missing',async()=>{const {uow}=makeUow({accessAllowed:false,items:[storedItem]});assert.deepEqual(await listPlanItems(context,workspace,uow),{listed:false,reason:'not_authorized'})})
test('rejects incorrectly scoped repository list results',async()=>{const {uow}=makeUow({returnWrongWorkspaceItem:true});assert.deepEqual(await listPlanItems(context,workspace,uow),{listed:false,reason:'not_authorized'})})
