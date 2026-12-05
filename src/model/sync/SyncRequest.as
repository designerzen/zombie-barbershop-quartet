package model.sync {
	import flash.display.*;
	import flash.events.*;
	import flash.media.*;
	import flash.utils.*;
	import flash.net.*;
	import com.greensock.TweenLite;
	
	public class SyncRequest {
		
		private var syncURL: String;
		private var loader: URLLoader;
		private var text: String;
		public var onCompleteCallback: Function;
		private var sendTime: Number;
		private var recieveTime: Number;
		
		public var serverTime: Number;
		public var offset: Number = 0;;
		
		public function SyncRequest(url: String)
		{	
			syncURL = url;
		}
		
		public function sync(callback: Function): void
		{
			onCompleteCallback = callback;
			loader = new URLLoader();
			loader.dataFormat = URLLoaderDataFormat.TEXT;
			loader.addEventListener(Event.COMPLETE, onComplete);
			//startSync();
			TweenLite.delayedCall(0.05 + Math.random()*0.05, startSync);
		}
		private function startSync(): void
		{
			sendTime = new Date().getTime();
			loader.load(new URLRequest(syncURL));
			sendTime = new Date().getTime();
		}
		
		public function onComplete(event: Event): void
		{ 
			recieveTime = new Date().getTime();
			loader.removeEventListener(Event.COMPLETE, onComplete);
			try {
				text = (event.target.data);
				//trace(text);
				var parts: Array = text.split(" ");
				//trace(text);
				serverTime = (Number(parts[0]) + Number(parts[1]))*1000;
				//trace("servertime: " + serverTime);
				var roundTrip: Number = recieveTime - sendTime;
				//trace("roundtrip: " + roundTrip);
				serverTime += roundTrip*0.5;
				offset = recieveTime - serverTime;
			} catch (e: TypeError) { 
				serverTime = new Date().getTime();
				offset = 0;
				//text = "0 0";
			}
			onCompleteCallback();
		}
		
	}
}