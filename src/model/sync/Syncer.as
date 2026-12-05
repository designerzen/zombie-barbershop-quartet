package model.sync {
	import flash.display.*;
	import flash.events.*;
	import flash.media.*;
	import flash.utils.*;
	import flash.net.*;
	import flash.system.*;
	import com.greensock.TweenLite;
	
	
	public class Syncer {
		
		private var syncs: Array;
		private var syncAttempts: Number = 16;
		private var onCompleteCallback: Function;
		public var syncDomain: String = "http://murderdeathkitty.net/output/zombie/";
		//public var syncDomain: String = "http://murderdeathkitty.net/output/chorus/";
		public var syncURL: String = syncDomain + "sync.php";
		
		public function Syncer(): void
		{
			syncs = [];
		}
		public function sync(callback: Function): void
		{
			onCompleteCallback = callback;
			Security.loadPolicyFile(syncDomain + "crossdomain.xml");
			nextSync();
		}
		public function nextSync(): void
		{
			var s: SyncRequest;
			if(syncs.length < syncAttempts){
				s = new SyncRequest(syncURL);
				syncs.push(s);
				TweenLite.delayedCall(0.1, s.sync, [nextSync]);
				//s.sync(nextSync);
			} else {
				//for each(s in syncs){
				//	trace(s.offset);
				//}
				//trace(syncs);
				//trace("mean: " + mean());
				//var a: Array = closestN(pruneAmount);
				//trace(a);
				//trace("mean: " + getOffset());
				onCompleteCallback();
			}
		}
		
		public function getOffset(): Number
		{
			var a: Array = syncs;
			while(a.length > 6){
				a = closestN(a.length-4, a);
			}
			//a = closestN(a.length-2, a);
			//a = closestN(syncAttempts-4, a);
			//a = closestN(syncAttempts-4, a);
			//a = closestN(syncAttempts-4, a);
			return mean(a);
		}
		
		public function mean(a: Array = null): Number
		{
			if(a == null){
				a = syncs;
			}
			var result: Number = 0;
			for each(var s: SyncRequest in a){
				result += s.offset;
			}
			return result/a.length;
		}
		public function closestN(n: Number, syncs: Array = null): Array
		{
			if(syncs == null) syncs = this.syncs;
			var m: Number = mean(syncs);
			var a: Array = [];
			var o: Object;
			var s: SyncRequest;
			for each(s in syncs){
				a.push({s: s, o: s.offset, d: Math.abs(s.offset - m)});
			}
			//trace(a);
			a.sortOn("d", Array.NUMERIC);
			var result: Array = [];
			for each(o in a){
				if(result.length >= n) break;
				result.push(o.s);
				//trace(o.s.offset);
			}
			return result;//a.slice(0, n);;
		}
		
	}
}