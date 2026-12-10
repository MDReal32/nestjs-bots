import type { Context, NextFunction } from "grammy";

import { Args, Ctx, Hears, Scope, Use } from "@mdreal/nestjs-grammy";
import { GrammyBotTester, GrammyTestingModule } from "@mdreal/nestjs-grammy-testing";
import type {} from "@mdreal/nestjs-grammy-testing/jest";
import { Injectable, Module } from "@nestjs/common";
import { Test } from "@nestjs/testing";

const order: string[] = [];

@Injectable()
@Use(async (_ctx, next) => {
  order.push("class");
  await next();
})
class Handlers {
  @Hears("ping")
  @Use(async (_ctx, next) => {
    order.push("method");
    await next();
  })
  async onPing(@Ctx() ctx: Context) {
    order.push("handler");
    await ctx.reply("pong");
  }

  @Hears(/^args/)
  async onArgs(@Args() args: [Context, NextFunction]) {
    await args[0].reply(`args:${args.length}`);
  }

  @Hears("legacy")
  async onLegacy(ctx: Context, next: NextFunction) {
    await ctx.reply(`legacy:${typeof next}`);
  }
}

@Injectable()
@Scope("other")
class OtherBotHandlers {
  @Hears("ping")
  async onPing(@Ctx() ctx: Context) {
    await ctx.reply("WRONG BOT");
  }
}

@Module({ providers: [Handlers, OtherBotHandlers] })
class HandlersModule {}

it("binds shared decorators on grammY", async () => {
  const moduleRef = await Test.createTestingModule({
    imports: [GrammyTestingModule.forRoot({ imports: [HandlersModule], botName: "default", token: "test-token" })]
  }).compile();
  await moduleRef.init();
  const tester = moduleRef.get(GrammyBotTester);

  await tester.sendMessage("ping");
  expect(tester).toHaveRepliedWithText("pong");
  expect(order).toEqual(["class", "method", "handler"]);
  await tester.sendMessage("args here");
  expect(tester).toHaveRepliedWithText("args:2");
  await tester.sendMessage("legacy");
  expect(tester).toHaveRepliedWithText("legacy:function");
  expect(tester).not.toHaveRepliedWithText("WRONG BOT");
  await moduleRef.close();
});
