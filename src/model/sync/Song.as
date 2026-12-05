package model.sync {
	import flash.display.*;
	import flash.events.*;
	import flash.media.*;
	import flash.utils.*;
	import flash.net.*;
	
	public class Song {
		
		public var tempo: Number;
		public var length: Number;
		public var events: Array;
		
		
		private var songURL: String;
		private var loader: URLLoader;
		private var text: String;
		public var onCompleteCallback: Function;
		public var song: Song;
		
		
		public function Song()
		{
			tempo = 120;
			length = 0;
			events = [];
		}	
		
		
		public function load(url: String, callback: Function): void
		{
			songURL = url;
			onCompleteCallback = callback;
			loader = new URLLoader();
			loader.dataFormat = URLLoaderDataFormat.TEXT;
			loader.addEventListener(Event.COMPLETE, onComplete);
			loader.load(new URLRequest(songURL));
		}
		
		public function onComplete(event: Event): void
		{ 
			loader.removeEventListener(Event.COMPLETE, onComplete);
			try {
				trace('parsing text');
				text = (event.target.data);
				var parts: Array = text.split("\n");
				tempo = Number(parts[0]);
				length = Number(parts[1]);
				var eventParts: Array;
				var max: int = parts.length;
				trace(max);
				for(var i: int = 2; i < max; ++i){
					eventParts = parts[i].split(':');
//					trace(eventParts);
					var notes: Array = [];
					var noteParts: Array = eventParts[1].split(',');
					for(var j: int = 0; j < noteParts.length; ++j){
						notes.push(Number(noteParts[j]));
					}
					
					var songEvent: SongEvent = new SongEvent(Number(eventParts[0]), notes, eventParts[2]);
					events.push(songEvent);
				}
			} catch (e: TypeError) { 
			}
			onCompleteCallback();
		}
		
		public function getEvents(lastTime: Number, nextTime: Number): Array
		{
			var result: Array = [];
			var max: int = events.length;
			//trace(events.length);
			for each (var songEvent: SongEvent in events){
				if(songEvent.position >= lastTime && songEvent.position < nextTime){
					result.push(songEvent);
				}
			}
			return result;
		}
		
		public function systemTimeToSongTime(time: Number): Number
		{
			time = time*tempo/60;
			return time%length;
		}
			
	}
}