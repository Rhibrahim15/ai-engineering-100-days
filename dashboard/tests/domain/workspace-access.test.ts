import test from 'node:test'
import assert from 'node:assert/strict'
import { accountId, membershipId, workspaceId } from '../../src/domain/models/ids.ts'
import type { Workspace, WorkspaceMembership } from '../../src/domain/models/workspace.ts'
import type { TrustedExecutionContext, UnitOfWork } from '../../src/application/ports/workspace-access.ts'
import { checkWorkspaceAccess } from '../../src/application/use-cases/check-workspace-access.ts'
const ownerId=accountId('account-1'),otherId=accountId('account-2'),targetId=workspaceId('workspace-1')
const timestamp='2026-12-02T10:00:00.000Z'
const workspace:Workspace={id:targetId,ownerAccountId:ownerId,name:'Personal Workspace',status:'active',createdAt:timestamp as Workspace['createdAt'],updatedAt:timestamp as Workspace['updatedAt']}
const membership:WorkspaceMembership={id:membershipId('membership-1'),workspaceId:targetId,accountId:ownerId,role:'owner',status:'active',createdAt:timestamp as WorkspaceMembership['createdAt']}
const context:TrustedExecutionContext={principal:{accountId:ownerId},correlationId:'test-request-1'}
function makeUnitOfWork(record:{workspace:Workspace;membership:WorkspaceMembership}|null):UnitOfWork{
 return {workspaceAccess:{findForAccount:async()=>record},execute:async(_scope,operation)=>operation({planItems:{create:async()=>{throw Error('unused')},list:async()=>[],findById:async()=>null,updateIfUnchanged:async()=>({updated:false,reason:'not_found'})}})}
}
test('allows an authenticated member of the requested workspace',async()=>assert.deepEqual(await checkWorkspaceAccess(context,targetId,makeUnitOfWork({workspace,membership})),{allowed:true}))
test('denies a missing execution context',async()=>assert.deepEqual(await checkWorkspaceAccess(null,targetId,makeUnitOfWork({workspace,membership})),{allowed:false,reason:'unauthenticated'}))
test('denies a missing workspace selector',async()=>assert.deepEqual(await checkWorkspaceAccess(context,null,makeUnitOfWork({workspace,membership})),{allowed:false,reason:'invalid_scope'}))
test('denies when no matching membership is found',async()=>assert.deepEqual(await checkWorkspaceAccess(context,targetId,makeUnitOfWork(null)),{allowed:false,reason:'not_authorized'}))
test('denies a repository result belonging to another account',async()=>assert.deepEqual(await checkWorkspaceAccess(context,targetId,makeUnitOfWork({workspace,membership:{...membership,accountId:otherId}})),{allowed:false,reason:'not_authorized'}))
test('denies a repository result for another workspace',async()=>assert.deepEqual(await checkWorkspaceAccess(context,targetId,makeUnitOfWork({workspace:{...workspace,id:workspaceId('workspace-2')},membership})),{allowed:false,reason:'not_authorized'}))
test('denies archived workspaces',async()=>assert.deepEqual(await checkWorkspaceAccess(context,targetId,makeUnitOfWork({workspace:{...workspace,status:'archived'},membership})),{allowed:false,reason:'not_authorized'}))
